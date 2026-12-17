// App paths, relative to FE_BASE_URL (from the explorations).
export const APP_PATHS = {
  dashboard: '/web/index.php/dashboard/index',
  employeeList: '/web/index.php/pim/viewEmployeeList',
  addEmployee: '/web/index.php/pim/addEmployee',
  employeeReports: '/web/index.php/pim/viewDefinedPredefinedReports',
  // The PIM employees API (watched on Save, and clean-up).
  employeesApi: '/web/index.php/api/v2/pim/employees',
  systemUsers: '/web/index.php/admin/viewSystemUsers',
  // The Admin menu item's link; it opens the System Users list.
  adminModule: '/web/index.php/admin/viewAdminModule',
  addUser: '/web/index.php/admin/saveSystemUser',
  // The Admin users API (watched on Save, and clean-up).
  usersApi: '/web/index.php/api/v2/admin/users',
  myInfo: '/web/index.php/pim/viewMyDetails',
  resetPassword: '/web/index.php/auth/requestPasswordResetCode',
  // The Logout item's link in the user menu (also its href attribute).
  logout: '/web/index.php/auth/logout',
  // Where the browser sends the login form (watched only to prove nothing was sent).
  loginValidate: '/web/index.php/auth/validate',
} as const;

// A URL that ends with this path, for toHaveURL (dots and other characters taken literally).
export function urlEndingWith(path: string): RegExp {
  return new RegExp(`${escapeRegExp(path)}$`);
}

const employeeProfilePrefix = '/web/index.php/pim/viewPersonalDetails/empNumber/';

// An employee's Personal Details page; empNumber is the app's internal number, not the Employee Id.
export function employeeProfilePath(empNumber: number): string {
  return `${employeeProfilePrefix}${empNumber}`;
}

// Any employee's Personal Details page, for toHaveURL; the number is the first group.
export const employeeProfileUrl = new RegExp(`${escapeRegExp(employeeProfilePrefix)}(\\d+)$`);

// A system user's Edit User page; id is the user's internal id (the main test user "Admin" is 1).
export function editUserPath(id: number): string {
  return `${APP_PATHS.addUser}/${id}`;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
