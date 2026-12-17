// App pages, relative to FE_BASE_URL (seen in explorations/login.md).
export const APP_PATHS = {
  dashboard: '/web/index.php/dashboard/index',
  employeeList: '/web/index.php/pim/viewEmployeeList',
  systemUsers: '/web/index.php/admin/viewSystemUsers',
  myInfo: '/web/index.php/pim/viewMyDetails',
  resetPassword: '/web/index.php/auth/requestPasswordResetCode',
  // Where the browser sends the login form (watched only to prove nothing was sent).
  loginValidate: '/web/index.php/auth/validate',
} as const;

// A URL that ends with this path, for toHaveURL (dots and other characters taken literally).
export function urlEndingWith(path: string): RegExp {
  return new RegExp(`${path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
}
