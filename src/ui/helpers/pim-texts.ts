// Texts of the PIM pages, exactly as seen in explorations/pim.md.
export const PIM_TEXTS = {
  addEmployeeTitle: 'Add Employee',
  oneRecordFound: '(1) Record Found',
  noRecordsFound: 'No Records Found',
  oneRecordSelected: '(1) Record Selected',
  deleteDialogTitle: 'Are you Sure?',
  deleteDialogText:
    'The selected record will be permanently deleted. Are you sure you want to continue?',
  toastSuccess: 'Success',
  toastDeleted: 'Successfully Deleted',
  toastUpdated: 'Successfully Updated',
  toastInfo: 'Info',
  // Messages under the Add Employee fields.
  required: 'Required',
  nameTooLong: 'Should not exceed 30 characters',
  employeeIdTooLong: 'Should not exceed 10 characters',
  employeeIdExists: 'Employee Id already exists',
  usernameTooShort: 'Should be at least 5 characters',
  usernameTooLong: 'Should not exceed 40 characters',
  usernameExists: 'Username already exists',
  passwordTooShort: 'Should have at least 7 characters',
  passwordTooLong: 'Should not exceed 64 characters',
  passwordNeedsNumber: 'Your password must contain minimum 1 number',
  passwordsDoNotMatch: 'Passwords do not match',
} as const;
