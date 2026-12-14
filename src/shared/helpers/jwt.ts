import { createSecretKey } from 'node:crypto';
import { jwtVerify, SignJWT } from 'jose';
import { TokenPayload } from '../types/index.js';

const JWT_ALGORITHM = 'HS256';
const JWT_EXPIRED = '2d';

export function createJWT(payload: TokenPayload, secret: string): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: JWT_ALGORITHM })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRED)
    .sign(createSecretKey(secret, 'utf-8'));
}

export async function verifyJWT(token: string, secret: string): Promise<TokenPayload> {
  const { payload } = await jwtVerify(token, createSecretKey(secret, 'utf-8'), { algorithms: [JWT_ALGORITHM] });

  if (typeof payload.id !== 'string' || typeof payload.email !== 'string') {
    throw new Error('Invalid token payload');
  }

  return { id: payload.id, email: payload.email };
}
