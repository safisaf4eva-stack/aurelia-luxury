import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const COOKIE_NAME = 'aurelia_owner_session';

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || 'aurelia-luxury-dev-secret-change-in-production-9840607865';
  return new TextEncoder().encode(secret);
}

export interface OwnerSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: 'owner';
}

export async function signOwnerToken(payload: OwnerSessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecretKey());
}

export async function verifyOwnerToken(token: string): Promise<OwnerSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (payload.role !== 'owner' || !payload.email) return null;
    return {
      sub: String(payload.sub || ''),
      email: String(payload.email),
      name: String(payload.name || 'Owner'),
      role: 'owner',
    };
  } catch {
    return null;
  }
}

export async function getOwnerSession(): Promise<OwnerSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyOwnerToken(token);
}

export async function requireOwner(): Promise<{ session: OwnerSessionPayload } | { error: NextResponse }> {
  const session = await getOwnerSession();
  if (!session) {
    return {
      error: NextResponse.json(
        { error: 'Unauthorized: Owner authentication required.' },
        { status: 401 }
      ),
    };
  }
  if (session.role !== 'owner') {
    return {
      error: NextResponse.json(
        { error: 'Forbidden: Owner role required.' },
        { status: 403 }
      ),
    };
  }
  return { session };
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;
