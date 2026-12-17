import type { Locator, Page } from '@playwright/test';

// The app's "Are you Sure?" confirmation dialog (explorations/pim.md "Delete dialog").
export class ConfirmDialog {
  readonly dialog: Locator;
  readonly title: Locator;
  readonly text: Locator;
  readonly cancelButton: Locator;
  readonly confirmButton: Locator;

  constructor(page: Page) {
    this.dialog = page.locator('.oxd-dialog-sheet');
    this.title = this.dialog.locator('.orangehrm-modal-header .oxd-text--card-title');
    this.text = this.dialog.locator('.oxd-text--card-body');
    // "No, Cancel": the plain (ghost) button of the footer.
    this.cancelButton = this.dialog.locator('.orangehrm-modal-footer button.oxd-button--ghost');
    // "Yes, Delete": the red (danger) button of the footer.
    this.confirmButton = this.dialog.locator(
      '.orangehrm-modal-footer button.oxd-button--label-danger',
    );
  }
}
