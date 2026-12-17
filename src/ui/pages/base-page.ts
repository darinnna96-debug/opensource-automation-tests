import { Locator, Page } from '@playwright/test';

export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  // The OXD message under a form field ("Required" ...), found by the field's name attribute.
  protected fieldMessage(fieldName: string): Locator {
    return this.page.locator(
      `form .oxd-input-group:has(input[name="${fieldName}"]) .oxd-input-group__message`,
    );
  }

  // Navigates to a path relative to the configured FE_BASE_URL.
  async goto(path: string): Promise<void> {
    await this.page.goto(path);
  }

  // Presses Tab (WebKit: Alt+Tab, which also stops on buttons) until the element has the focus; false when it is
  // not reached within maxTabs presses.
  async tabTo(target: Locator, maxTabs = 60): Promise<boolean> {
    const tabKey =
      this.page.context().browser()?.browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab';
    // Not on the page: nothing to reach (and evaluate() would wait for it until the test times out).
    if ((await target.count()) === 0) return false;
    for (let i = 0; i < maxTabs; i++) {
      await this.page.keyboard.press(tabKey);
      if (await target.evaluate((element) => element === element.ownerDocument.activeElement))
        return true;
    }
    return false;
  }
}
