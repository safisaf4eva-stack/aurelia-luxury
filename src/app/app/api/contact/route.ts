import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { name, email, phone, subject, message } = await request.json();
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json({ error: 'Name, email, and message are required.' }, { status: 400 });
    }
    const db = await getDb();
    db.prepare(`
      INSERT INTO inquiries (name, email, phone, subject, message)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      name.trim(),
      email.trim(),
      String(phone || '').trim(),
      String(subject || 'Boutique Inquiry').trim(),
      message.trim()
    );
    return NextResponse.json({ success: true, message: 'Thank you. Our concierge will respond shortly.' }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to submit inquiry.' }, { status: 500 });
  }
}
