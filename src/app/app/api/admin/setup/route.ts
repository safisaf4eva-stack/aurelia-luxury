import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getDb } from '@/lib/db';
import { signOwnerToken, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const db = await getDb(true);
    const existing = (db.prepare('SELECT COUNT(*) as c FROM admins').get() as { c: number }).c;
    if (existing > 0) {
      return NextResponse.json(
        { error: 'Owner account is already configured. Please sign in.' },
        { status: 403 }
      );
    }

    const { email, name, password } = await request.json();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || 'Aurelia Owner').trim();
    const cleanPassword = String(password || '');

    if (!cleanEmail || !cleanEmail.includes('@')) {
      return NextResponse.json({ error: 'Valid owner email is required.' }, { status: 400 });
    }
    if (cleanPassword.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });
    }

    const hash = await bcrypt.hash(cleanPassword, 12);
    const info = db
      .prepare('INSERT INTO admins (email, name, password_hash, role) VALUES (?, ?, ?, ?)')
      .run(cleanEmail, cleanName, hash, 'owner');
    await db.flush();

    const token = await signOwnerToken({
      sub: String(info.lastInsertRowid),
      email: cleanEmail,
      name: cleanName,
      role: 'owner',
    });

    const res = NextResponse.json({
      success: true,
      owner: { email: cleanEmail, name: cleanName, role: 'owner' },
    }, { status: 201 });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: request.headers.get('x-forwarded-proto') === 'https' || request.nextUrl.protocol === 'https:',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error('Admin setup error:', err);
    return NextResponse.json({ error: 'Failed to create owner account.' }, { status: 500 });
  }
}
