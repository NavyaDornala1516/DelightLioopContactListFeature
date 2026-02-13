import { Page, Locator, expect } from "@playwright/test";
import path from "path";

export class ContactListDetailsPage {
  readonly page: Page;
  readonly importCsvBtn: Locator;
  readonly importModal: Locator;
  readonly fileInput: Locator;
  readonly nextStepBtn: Locator;
  readonly importContactBtn: Locator;
  readonly addContactPanel: Locator;
  readonly addContactBtn: Locator;
  readonly addToListBtn: Locator;
  readonly searchInput: Locator;
  readonly contactResults: Locator;
  readonly backToContactListBtn: Locator;
  readonly contactRows: Locator;

  readonly uploadErrorTitle: Locator;
  readonly uploadErrorMessage: Locator;
  readonly contactCheckboxes: Locator;
  readonly uploadEmptyCsvFile: Locator;
  readonly validationError: Locator;
  readonly createContactDialog: Locator;

  constructor(page: Page) {
    this.page = page;

    this.importCsvBtn = page.getByRole("button", { name: "Import" });

    this.importModal = page.getByRole("dialog", {
      name: "Import from CSV",
    });

    this.fileInput = this.importModal.locator("#csv-file-input");

    this.nextStepBtn = this.importModal.getByRole("button", {
      name: "Next step",
    });

    this.importContactBtn = this.importModal.getByRole("button", {
      name: "Import Contacts",
    });

    this.addContactBtn = this.page
      .getByRole("button", { name: "Add Contact" })
      .filter({ has: this.page.getByText("Add Contacts") })
      .first();

    this.addContactPanel = page.getByRole("region", {
      name: "Add Contacts to List",
    });

    this.searchInput = page.getByPlaceholder(
      "Search contacts by name or email...",
    );

    this.contactResults = page.locator('[aria-label^="Select"]');

    this.addToListBtn = page.getByRole("button", {
      name: /Add \d+ to List/i,
    });

    this.uploadErrorTitle = page.getByText("Upload Error");
    this.uploadErrorMessage = page.getByText(
      "Invalid file type. Only CSV files are allowed.",
    );

    this.backToContactListBtn = page.getByRole("button", {
      name: "Back to Contact Lists",
    });
    this.contactCheckboxes = this.page.getByRole("checkbox");
    this.contactRows = page.locator('[role="button"][aria-disabled="false"]');

    this.uploadEmptyCsvFile = this.page.getByText(
      "CSV file has no data. Please ensure the file has a header row and at least one data row.",
      { exact: true },
    );

    this.validationError = page.getByText(/email already exists/i);
    this.createContactDialog = page.getByRole("dialog");
  }

  async openImportCsvModal() {
    await this.importCsvBtn.click();
    await expect(this.importModal).toBeVisible({ timeout: 20000 });
  }

  async uploadCsv(fileName: string) {
    const filePath = path.resolve(process.cwd(), fileName);
    await this.fileInput.setInputFiles(filePath);

    await expect(this.nextStepBtn).toBeEnabled({ timeout: 30000 });
  }

  async completeCsvWizard() {
    // Robust wizard handling: loop until "Import Contacts" is ready
    const startTime = Date.now();
    const timeout = 30000;

    while (Date.now() - startTime < timeout) {
      if (await this.importContactBtn.isVisible()) {
        break;
      }

      if (await this.nextStepBtn.isVisible()) {
        await this.nextStepBtn.click();
        await this.page.waitForTimeout(500); // stable click
        continue;
      }

      if (await this.page.getByRole("button", { name: "Resolve Duplicates" }).isVisible()) {
        await this.page.getByRole("button", { name: "Resolve Duplicates" }).click();
        await this.page.getByRole("button", { name: "Skip" }).click();
        await this.page.getByRole("button", { name: "Next step" }).click();
        continue;
      }

      await this.page.waitForTimeout(500);
    }

    await expect(this.importContactBtn).toBeEnabled({ timeout: 10000 });
    await this.importContactBtn.click();
    await expect(this.importModal).toBeHidden({ timeout: 10000 });
  }

  async confirmImport() {
    await expect(this.importContactBtn).toBeVisible({ timeout: 30000 });
    await expect(this.importContactBtn).toBeEnabled({ timeout: 30000 });
    await this.importContactBtn.click();
    await expect(this.importModal).toBeHidden({ timeout: 10000 });
  }

  async openAddContact(expectModal = true) {
    await expect(
      this.page.getByRole("button", { name: /add contact/i }),
    ).toBeVisible({ timeout: 20000 });

    const addContactBtn = this.page.getByRole("button", {
      name: /add contact/i,
    });

    await expect(addContactBtn).toBeVisible({ timeout: 20000 });
    await expect(addContactBtn).toBeEnabled();

    await addContactBtn.click();

    if (expectModal) {
      // Small delay to allow overlay/animation to stabilize
      await this.page.waitForTimeout(1000);
      await expect(this.page.getByRole("dialog").or(this.addContactPanel)).toBeVisible({
        timeout: 20000,
      });
    }
  }

  async searchContact(email: string) {
    const searchInput = this.page.getByPlaceholder(
      "Search contacts by name or email...",
    );

    await expect(searchInput).toBeVisible({ timeout: 10000 });

    await searchInput.fill("");
    await searchInput.fill(email);

    await expect(this.page.getByText(email, { exact: false })).toBeVisible({
      timeout: 15000,
    });
  }

  async selectFirstVisibleContact() {
    const firstResultRow = this.page
      .getByRole("row")
      .filter({
        has: this.page.locator("td").first(),
      })
      .first();

    await expect(firstResultRow).toBeVisible({ timeout: 20000 });

    await firstResultRow.click();

    await expect(this.addToListBtn).toBeEnabled({ timeout: 20000 });
  }

  async addSelectedContactToList() {
    await expect(this.addToListBtn).toBeEnabled({ timeout: 20000 });
    await this.addToListBtn.click();
  }

  async selectContactByFullName(fullName: string) {
    const checkbox = this.page.getByRole("checkbox", {
      name: `Select ${fullName}`,
      exact: true,
    });

    await expect(checkbox).toBeVisible({ timeout: 20000 });
    await checkbox.check();

    await expect(this.addToListBtn).toBeEnabled({ timeout: 20000 });
  }
  async selectAllVisibleContacts() {
    const contactCards = this.page.locator(
      'div[role="button"][aria-disabled="false"]',
    );

    await expect(contactCards.first()).toBeVisible({ timeout: 20000 });

    const count = await contactCards.count();
    console.log(`Found ${count} contacts`);

    for (let i = 0; i < count; i++) {
      await contactCards.nth(i).scrollIntoViewIfNeeded();
      await contactCards.nth(i).click();
    }

    await expect(this.addToListBtn).toBeEnabled({ timeout: 20000 });
  }

  async addToList() {
    await expect(this.addToListBtn).toBeEnabled();
    await this.addToListBtn.click();
  }

  async verifyDuplicateEmailErrorShown() {
    await expect(this.validationError).toBeVisible();
    await expect(this.createContactDialog).toBeVisible();
  }

  async waitForContactCountIncrease(previousCount: number) {
    const countLabel = this.page.getByText(/contacts/i).first();

    await expect
      .poll(async () => {
        const text = await countLabel.textContent();
        return Number(text?.match(/\d+/)?.[0]);
      })
      .toBeGreaterThan(previousCount);
  }

  async clickBackToContactLists() {
    const backBtn = this.page.getByRole("button", {
      name: /Back to Contact Lists/i,
    });

    if ((await backBtn.count()) === 0) {
      await this.page.goto("/contact-lists");
      return;
    }

    await backBtn.click();

    await expect(
      this.page.getByRole("button", { name: "New Contact List" }),
    ).toBeVisible({ timeout: 15000 });
  }

  async getActualContactsCount(): Promise<number> {
    const countText = await this.page
      .getByText(/contacts$/i)
      .first()
      .textContent();

    return Number(countText?.match(/\d+/)?.[0]);
  }

  async addOneContact(searchText = "navya") {
    await this.openAddContact();

    // The \"Add Contacts to List\" panel is a side panel (region or dialog)
    const panel = this.page.getByRole("dialog").or(this.addContactPanel);

    const searchInput = panel.getByPlaceholder(
      "Search contacts by name or email...",
    );

    if (await searchInput.count()) {
      await searchInput.fill(searchText);
      // Wait for results to update (networkidle might not be enough for React search)
      await this.page.waitForTimeout(1000);
    }

    const checkboxes = panel.getByRole("checkbox");
    // In the side panel, there is usually no \"Select All\" checkbox at the top,
    // so we take the first search result's checkbox.
    await expect(checkboxes.first()).toBeVisible({ timeout: 20000 });

    await checkboxes.first().click({ force: true });

    const addToListBtn = panel.getByRole("button", {
      name: /Add \d+ to List/i,
    });

    await expect(addToListBtn).toBeEnabled({ timeout: 20000 });
    await addToListBtn.click();
  }

  async uploadInvalidFile(filePath: string) {
    await this.fileInput.setInputFiles(filePath);
  }

  async verifyInvalidFileUploadError() {
    await expect(this.page.getByText("Upload Error")).toBeVisible({
      timeout: 15000,
    });

    await expect(
      this.page.getByText("Invalid file type. Only CSV files are allowed."),
    ).toBeVisible();
  }

  async verifyingUploadEmptyCsvFile() {
    await expect(this.uploadErrorTitle).toBeVisible({ timeout: 10000 });
    await expect(this.uploadEmptyCsvFile).toBeVisible();
  }

  async selectMultipleContacts(count: number) {

    const total = await this.contactCheckboxes.count();
    const limit = Math.min(count, total);

    for (let i = 0; i < limit; i++) {
      await this.contactCheckboxes.nth(i).check({ force: true });
    }
  }

  async verifyAddToListButtonIsNotVisible() {
    await expect(this.addToListBtn).toHaveCount(0);
  }
  getContactRowByEmail(email: string) {
    return this.page.getByRole("row").filter({
      has: this.page.getByText(email, { exact: true }),
    });
  }
  async openRenameList() {
    const renameBtn = this.page.getByRole("button", { name: /rename/i });
    await expect(renameBtn).toBeVisible();
    await renameBtn.click();
  }

  async renameList(name: string) {
    const input = this.page.getByPlaceholder(/list name/i);
    await expect(input).toBeVisible();

    await input.fill("");
    await input.fill(name);

    await this.page.getByRole("button", { name: /save/i }).click();
  }
  async selectAllContacts() {
    const rows = this.page.locator("tbody tr");
    const count = await rows.count();

    for (let i = 0; i < count; i++) {
      await rows.nth(i).click();
    }
  }
  async getContactCount() {
    return await this.page.locator("tbody tr").count();
  }
  async openDuplicateList() {
    const duplicateBtn = this.page.getByRole("button", {
      name: /duplicate/i,
    });

    await expect(duplicateBtn).toBeVisible();
    await duplicateBtn.click();
  }
}
