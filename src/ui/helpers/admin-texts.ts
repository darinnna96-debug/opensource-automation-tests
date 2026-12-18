// Texts of Admin > User Management, exactly as seen in explorations/admin-user-management.md (shared list,
// dialog and toast texts: APP_TEXTS).
export const ADMIN_TEXTS = {
  addUserTitle: 'Add User',
  editUserTitle: 'Edit User',
  roleAdmin: 'Admin',
  roleEss: 'ESS',
  statusEnabled: 'Enabled',
  statusDisabled: 'Disabled',
  cannotBeDeleted: 'Cannot be deleted',
  required: 'Required',
  usernameTooShort: 'Should be at least 5 characters',
  usernameTooLong: 'Should not exceed 40 characters',
  // Q-2: PIM shows "Username already exists" for the same check.
  usernameExists: 'Already exists',
  invalid: 'Invalid',
} as const;
