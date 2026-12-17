// Test data helpers. Everything a test creates is named with QA_PREFIX, so a leftover is easy to find and
// only test data is ever deleted.
export const QA_PREFIX = 'QA-';

// A unique name for an item a test creates: "QA-" + time + random part.
export function uniqueName(length = 16): string {
  const unique = `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
  return `${QA_PREFIX}${unique}`.slice(0, Math.max(length, QA_PREFIX.length + 6));
}

// Last name of every employee a test creates (the first name is a uniqueName()).
export const QA_EMPLOYEE_LAST_NAME = `${QA_PREFIX}Employee`;

// A 10-digit Employee Id (the field's maximum) for an employee a test creates. The Id the app fills in is the
// next free number, so parallel tests got the same one and the later save failed with "Employee Id already exists".
export function uniqueEmployeeId(): string {
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0');
  return `${Date.now().toString().slice(-7)}${random}`;
}

// A login that matches no account (for failed-login tests; never the shared Admin account, which could get locked).
export const UNKNOWN_USER = {
  username: `${QA_PREFIX}not-a-user`,
  password: `${QA_PREFIX}not-a-password`,
} as const;

// XPath string literal that is safe for any text (quotes included), for locators anchored on test data.
export function xpathString(text: string): string {
  if (!text.includes("'")) return `'${text}'`;
  if (!text.includes('"')) return `"${text}"`;
  return `concat('${text.split("'").join(`', "'", '`)}')`;
}
