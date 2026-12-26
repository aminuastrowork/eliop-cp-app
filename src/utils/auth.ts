const ADMIN_EMAILS = new Set([
  'ahmed@enovatelab.org',
]);

const ADMIN_DEPARTMENTS = new Set([
  'executive',
  'hr',
  'human resources',
]);

const ADMIN_TITLES = [
  'founder',
  'executive director',
  'head of',
  'hr',
  'lead',
  'admin',
];

export function resolveAdminAccess(params: {
  email?: string;
  department?: string;
  position?: string;
}): boolean {
  const email = (params.email ?? '').trim().toLowerCase();
  const department = (params.department ?? '').trim().toLowerCase();
  const position = (params.position ?? '').trim().toLowerCase();

  if (email && ADMIN_EMAILS.has(email)) return true;
  if (department && ADMIN_DEPARTMENTS.has(department)) return true;
  if (position && ADMIN_TITLES.some((kw) => position.includes(kw))) return true;

  return false;
}
