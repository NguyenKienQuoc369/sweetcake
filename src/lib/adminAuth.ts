import { NextRequest } from 'next/server';

export function isAuthorizedAdmin(request: NextRequest): boolean {
  const expected = process.env.ADMIN_PASSCODE?.trim() || 'sweet2026';
  const provided = request.headers.get('x-admin-passcode')?.trim() || '';
  return Boolean(provided && provided === expected);
}
