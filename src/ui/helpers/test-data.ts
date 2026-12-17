// Test data helpers. Everything a test creates is named with QA_PREFIX, so a leftover is easy to find and
// only test data is ever deleted.
export const QA_PREFIX = 'QA-';

// A unique 16-character name for an item a test creates: "QA-" + time + random part.
export function uniqueName(): string {
  const unique = `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
  return `${QA_PREFIX}${unique}`.slice(0, 16);
}

// Last name of every employee a test creates (the first name is a uniqueName()).
export const QA_EMPLOYEE_LAST_NAME = `${QA_PREFIX}Employee`;

// A 10-digit Employee Id (the field's maximum) for an employee a test creates. The app's default Id is the next
// free number, which parallel tests would share.
export function uniqueEmployeeId(): string {
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0');
  return `${Date.now().toString().slice(-7)}${random}`;
}

// A made-up password for a test's own system user: 13 characters with a digit (app rule: 7-64). Never a real
// account's password; never print it.
export function testPassword(): string {
  return `Qa${Math.random().toString(36).slice(2).padEnd(10, 'q').slice(0, 10)}7`;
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
