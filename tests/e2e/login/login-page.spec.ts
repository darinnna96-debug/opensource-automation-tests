// The login page: focus, social links, phone-sized screen; external sites never opened (TC-LOG-006, 028, 029).
import { test, expect } from '@ui/fixtures/ui-fixtures';
import { TIMEOUT } from '@config/timeouts';
import { LOGGED_OUT } from '@ui/helpers/session';

// OrangeHRM's social pages, in the order they appear under the form (explorations/login.md #1).
const socialPages = [
  'https://www.linkedin.com/company/orangehrm/mycompany/',
  'https://www.facebook.com/OrangeHRM/',
  'https://twitter.com/orangehrm?lang=en',
  'https://www.youtube.com/c/OrangeHRMInc',
];
const phoneScreen = { width: 375, height: 812 };

test.describe('Login page', { tag: '@standard' }, () => {
  test.use({ storageState: LOGGED_OUT });
  // The login page can be slow to load on the demo.
  test.describe.configure({ timeout: TIMEOUT.test });

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  // TC-LOG-006
  test('User can type the username right away when the login page opens', async ({ loginPage }) => {
    await expect(loginPage.usernameInput).toBeFocused();
  });

  // TC-LOG-028: attributes only, so the test never depends on the external sites.
  test("User finds OrangeHRM's social pages linked under the login form, opening in a new tab", async ({
    loginPage,
  }) => {
    await expect(loginPage.socialLinks).toHaveCount(socialPages.length);
    const hrefs = await loginPage.socialLinks.evaluateAll((links) =>
      links.map((a) => a.getAttribute('href')),
    );
    expect(hrefs, 'links and their order').toEqual(socialPages);

    const targets = await loginPage.socialLinks.evaluateAll((links) =>
      links.map((a) => a.getAttribute('target')),
    );
    expect(targets, 'every link opens in a new tab').toEqual(socialPages.map(() => '_blank'));
  });

  test.describe('on a phone-sized screen', () => {
    test.use({ viewport: phoneScreen });

    // TC-LOG-029
    test('User on a phone-sized screen sees the whole login form', async ({ loginPage }) => {
      const formParts = [
        { name: 'Username', part: loginPage.usernameInput },
        { name: 'Password', part: loginPage.passwordInput },
        { name: 'LOGIN button', part: loginPage.submitButton },
      ];
      for (const { name, part } of formParts) {
        await expect(part, `${name} visible`).toBeVisible();
      }

      // Nothing cut off on the right: every right edge stays inside the screen width.
      for (const { name, part } of formParts) {
        const box = await part.boundingBox();
        const rightEdge = box ? box.x + box.width : Number.POSITIVE_INFINITY;
        expect(rightEdge, `right edge of ${name}`).toBeLessThanOrEqual(phoneScreen.width);
      }
    });
  });
});
