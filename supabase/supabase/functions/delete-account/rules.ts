// Pure rules for delete-account. No imports, so tools/src/function-checks can
// run them under Node.

// Admins and superadmins cannot delete themselves: a superadmin must lower
// their role first, so the last superadmin cannot lock everyone out.
export function staffRefused(role: string | null): boolean {
  return role === 'admin' || role === 'superadmin'
}

// The typed confirmation must equal the username exactly (case and spaces
// count). An empty username never confirms.
export function usernameConfirmed(typed: unknown, username: string): boolean {
  return typeof typed === 'string' && username !== '' && typed === username
}
