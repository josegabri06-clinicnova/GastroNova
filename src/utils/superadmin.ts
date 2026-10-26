export const SUPERADMIN_EMAILS: string[] = [
  'josegabri06@gmail.com',
  'xtechconsultantit@gmail.com',
];

export function isSuperAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return SUPERADMIN_EMAILS.includes(email.trim().toLowerCase());
}