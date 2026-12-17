// App pages, relative to FE_BASE_URL (seen in explorations/login.md and pim.md).
export const APP_PATHS = {
  dashboard: '/web/index.php/dashboard/index',
  employeeList: '/web/index.php/pim/viewEmployeeList',
  addEmployee: '/web/index.php/pim/addEmployee',
  employeeReports: '/web/index.php/pim/viewDefinedPredefinedReports',
  // The PIM employees API (setup and clean-up only).
  employeesApi: '/web/index.php/api/v2/pim/employees',
  systemUsers: '/web/index.php/admin/viewSystemUsers',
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

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
