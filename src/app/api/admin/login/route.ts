import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getDb } from '@/lib/db';
import { signOwnerToken, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPassword = String(password || '');

    if (!cleanEmail || !cleanPassword) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const db = await getDb();
    const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(cleanEmail) as
      | { id: number; email: string; name: string; password_hash: string; role: string }
      | undefined;

    if (!admin) {
      return NextResponse.json({ error: 'Invalid owner credentials.' }, { status: 401 });
    }

    const valid = await bcrypt.compare(cleanPassword, admin.password_hash);
    if (!valid || admin.role !== 'owner') {
      return NextResponse.json({ error: 'Invalid owner credentials.' }, { status: 401 });
    }

    const token = await signOwnerToken({
      sub: String(admin.id),
      email: admin.email,
      name: admin.name,
      role: 'owner',
    });

    const res = NextResponse.json({
      success: true,
      owner: { email: admin.email, name: admin.name, role: 'owner' },
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: request.headers.get('x-forwarded-proto') === 'https' || request.nextUrl.protocol === 'https:',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error('Admin login error:', err);
    return NextResponse.json({ error: 'Authentication failed.' }, { status: 500 });
  }
}
