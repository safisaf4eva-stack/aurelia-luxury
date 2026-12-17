import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getOwnerSession } from '@/lib/auth';

export async function GET() {
  const db = await getDb(true);
  const count = (db.prepare('SELECT COUNT(*) as c FROM admins').get() as { c: number }).c;
  const session = await getOwnerSession();
  return NextResponse.json({
    ownerExists: count > 0,
    authenticated: Boolean(session),
    owner: session ? { email: session.email, name: session.name, role: session.role } : null,
  });
}
