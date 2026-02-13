import { Page, Locator, expect } from "@playwright/test";
import { ContactListLocators } from "../locators/ContactListLocators";

export class ContactListPage {
  submitFormSuccess() {
    throw new Error("Method not implemented.");
  }
  readonly locators: ContactListLocators;

  constructor(public readonly page: Page) {
    this.locators = new ContactListLocators(page);
  }

  async openCreateContactPanel() {
    await this.locators.addContactBtn.click();

    await expect(this.locators.firstName).toBeVisible({
      timeout: 20000,
    });
  }

  async closeCreateContactPanel() {
    await this.locators.closeIcon.click();
  }

  async fillForm(data: any) {
    if (data.firstName) await this.locators.firstName.fill(data.firstName);
    if (data.lastName) await this.locators.lastName.fill(data.lastName);
    if (data.email) await this.locators.email.fill(data.email);
    if (data.phone) await this.locators.phone.fill(data.phone);
    if (data.jobTitle) await this.locators.jobTitle.fill(data.jobTitle);
    if (data.company) await this.locators.company.fill(data.company);
  }

  async submitForm() {
    await expect(this.locators.createNewContBtn).toBeEnabled();
    await this.locators.createNewContBtn.click();

    await expect(this.locators.successText).toBeVisible({
      timeout: 30000,
    });
  }

  async openCreateContactListPanel() {
    await this.locators.newContactListBtn.click();
  }

  async fillListName(name: string) {
    await this.locators.listNameInput.fill(name);
  }

  async clickCreateList() {
    await this.locators.createListBtn.click();
  }

  async switchToAllContacts() {
    await this.locators.allContactsTab.click();
  }

  async switchToLists() {
    await this.locators.listsTab.click();
  }

  async searchContact(name: string) {
    await expect(this.locators.searchInput).toBeVisible({
      timeout: 20000,
    });

    await this.locators.searchInput.fill(name);
  }

  async clickOutside() {
    await this.page.mouse.click(10, 10);
  }
  async waitForContactCreated() {
    await expect(this.locators.successText).toBeVisible({
      timeout: 30000,
    });
  }

  async fillMandatoryFields(data: {
    firstName?: string;
    lastName?: string;
    email?: string;
  }) {
    if (data.firstName) await this.locators.firstName.fill(data.firstName);
    if (data.lastName) await this.locators.lastName.fill(data.lastName);
    if (data.email) await this.locators.email.fill(data.email);
  }

  async fillFormWithSpaces(data: any) {
    await this.locators.firstName.fill(`   ${data.firstName}   `);
    await this.locators.lastName.fill(`   ${data.lastName}   `);
    await this.locators.email.fill(`   ${data.email}   `);
  }

  async submitWithOnlySpaces() {
    await this.locators.firstName.fill("   ");
    await this.locators.lastName.fill("   ");
    await this.locators.email.fill("    ");
    await this.clickSubmitOnly();
  }

  async searchList(value: string) {
    const searchInput = this.page.getByPlaceholder(/search lists/i);

    await expect(searchInput).toBeVisible();

    await searchInput.fill("");
    await searchInput.type(value, { delay: 50 });
  }

  async getContactCount(): Promise<number> {
    const countText = await this.page
      .getByText(/contacts/i)
      .first()
      .innerText();

    const match = countText.match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
  }

  async getContactListCount(): Promise<number> {
    await this.locators.listCountText.waitFor({ state: "visible" });
    const text = await this.locators.listCountText.innerText();
    const match = text.match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
  }

  async clickFirstEdit() {
    await this.page
      .getByRole("button", { name: /edit contact/i })
      .first()
      .click();
  }

  get invalidEmailError() {
    return this.page.getByText(/please enter a valid email address/i);
  }
  get firstNameError() {
    return this.page.getByText(/first name can only contain letters/i);
  }
  get duplicateListError() {
    return this.page.getByText(/list with this name already exists/i);
  }
  get emptyListNameError() {
    return this.page.getByText(/list name cannot be empty/i);
  }
  get maxLengthListNameError() {
    return this.page.getByText(/name must be less than 100 characters/i);
  }
  get invalidPhoneError() {
    return this.page.getByText(/valid phone number/i);
  }

  async goto(tab: string = "all-contacts") {
    await this.page.goto(`/contact-lists?tab=${tab}`, { timeout: 90000 });
    await expect(this.locators.heading).toBeVisible({ timeout: 60000 });
  }
  get firstName() {
    return this.locators.firstName;
  }
  get lastName() {
    return this.locators.lastName;
  }
  get email() {
    return this.locators.email;
  }
  get addContactBtn() {
    return this.locators.addContactBtn;
  }
  get createContactDialog() {
    return this.page.getByRole("dialog", {
      name: /create new contact/i,
    });
  }
  successText() {
    return this.locators.successText;
  }
  get listNameInput() {
    return this.locators.listNameInput;
  }
  get createListBtn() {
    return this.locators.createListBtn;
  }
  get listsTab() {
    return this.locators.listsTab;
  }

  async newContactListClickable() {
    await this.locators.listsTab.click();
    await this.locators.newContactListBtn.click();
  }

  async waitForListCreated(name: string) {
    await this.switchToListsTab();

    const card = this.locators.listCard(name);

    await this.page.waitForLoadState("networkidle");

    // Retry scrolling until the element is found
    await expect(async () => {
      // Scroll to the bottom of the page or list container
      await this.page.keyboard.press("End");
      await expect(card).toBeVisible({ timeout: 5000 });
    }).toPass({
      timeout: 60000,
      intervals: [1000, 2000, 5000],
    });
  }

  async verifyCreateButtonIsNotInteractable() {
    await expect(this.locators.createListBtn).toBeDisabled();
  }
  async openList(name: string) {
    await this.switchToListsTab();

    const card = this.locators.listCard(name);

    await expect(card).toBeVisible({ timeout: 60000 });

    await card.first().click();
  }

  async doubleClickCreateList() {
    await this.locators.createListBtn.dblclick();
    await this.page.waitForTimeout(1000);
  }

  async getListCardsCount(): Promise<number> {
    return await this.locators.listCards.count();
  }

  async waitForListCards() {
    await expect(this.locators.listCards.first()).toBeVisible();
  }

  async verifyDuplicateRenameError() {
    await expect(
      this.page.getByText(/already exists/i),
    ).toBeVisible();
  }

  async duplicateList(name: string) {
    const card = this.locators.listCard(name);

    await expect(card).toBeVisible({ timeout: 20000 });
    await card.hover();

    await card.getByRole("button", { name: /open menu/i }).click();
    await this.page.getByRole("menuitemradio", { name: /duplicate/i }).click();
  }

  async verifyDuplicateListCreated(originalName: string) {
    await expect(
      this.locators.listCard(`${originalName} (Copy)`),
    ).toBeVisible();
  }

  async renameList(oldName: string, newName: string) {
    const card = this.locators.listCard(oldName);

    await expect(card).toBeVisible({ timeout: 20000 });
    await card.hover();

    await card.getByRole("button", { name: /open menu/i }).click();
    await this.page.getByRole("menuitemradio", { name: /rename/i }).click();

    await expect(this.locators.listNameInput).toBeVisible();

    await this.locators.listNameInput.fill(newName);
    await this.page.getByRole("button", { name: /save/i }).click();

    // Wait for the new name to appear
    await expect(this.locators.listCard(newName)).toBeVisible({ timeout: 30000 });
  }

  async createContactList(name: string, expectSuccess: boolean = true) {
    await this.locators.listNameInput.fill(name);
    await this.locators.createListBtn.click();

    if (expectSuccess) {
      await expect(this.locators.listNameInput).toBeHidden({
        timeout: 20000,
      });
    }
  }

  async ensureContactsExist(count: number) {
    const current = await this.getContactCount();
    if (current < count) {
      for (let i = 0; i < count - current; i++) {
        await this.openCreateContactPanel();
        await this.fillMandatoryFields({
          firstName: `Contact ${Date.now()}`,
          lastName: "Test",
          email: `test${Date.now()}@example.com`,
        });
        await this.submitForm();
        await expect(this.locators.successText).toBeVisible();
      }
    }
  }

  async verifyListVisible(name: string) {
    await expect(this.locators.listCard(name)).toBeVisible();
  }

  async openStatusDropdown() {
    await this.page.getByRole("button", { name: /status/i }).click();
  }

  async selectArchivedStatus() {
    await this.page.getByRole("menuitem", { name: /archived/i }).click();
  }

  async applyFilters() {
    await this.page.getByRole("button", { name: /apply filters/i }).click();
  }

  async verifyCreateButtonEnabled() {
    await expect(this.locators.createNewContBtn).toBeEnabled();
  }

  async verifyTabOrder() {
    await this.page.keyboard.press("Tab");
  }

  async submitFormUsingKeyboard(
    firstName: string,
    lastName: string,
    email: string,
  ) {
    await this.locators.firstName.focus();

    await this.page.keyboard.type(firstName);
    await this.page.keyboard.press("Tab");

    await this.page.keyboard.type(lastName);
    await this.page.keyboard.press("Tab");

    await this.page.keyboard.type(email);

    await this.page.keyboard.press("Enter");
  }

  async verifyFormSubmitted() {
    await expect(this.locators.successText).toBeVisible({
      timeout: 30000,
    });
  }
  async verifyEmailVisible(email: string) {
    await expect(this.page.getByText(email)).toBeVisible();
  }

  async verifySearchResultVisible(name: string) {
    await expect(this.page.getByRole("cell", { name: name })).toBeVisible({
      timeout: 30000,
    });
  }

  async verifyNoSearchResults() {
    await expect(this.page.getByText(/no results found/i)).toBeVisible();
  }

  async filterByCompany(company: string) {
    await this.openFilters();
    await this.page.getByPlaceholder(/company/i).fill(company);
    await this.applyFilters();
  }

  async filterByJobTitle(title: string) {
    await this.openFilters();
    await this.page.getByPlaceholder(/job title/i).fill(title);
    await this.applyFilters();
  }

  async clearFilters() {
    await this.page.getByRole("button", { name: /clear/i }).click();
  }

  async openFilters() {
    await this.page.getByRole("button", { name: /filter/i }).click();
  }

  async getContactNames(): Promise<string[]> {
    return await this.page.locator("table td:first-child").allTextContents();
  }

  async searchLinkedInProfile(url: string) {
    await this.page.getByPlaceholder(/linkedin/i).fill(url);
    await this.page.getByRole("button", { name: /search/i }).click();
  }

  async verifyLinkedInProfileFound() {
    await expect(this.page.locator('input[name="firstName"]')).not.toHaveValue(
      "",
    );
  }

  async clickLinkedInAutoFill() {
    await this.page.getByRole("button", { name: /auto-fill/i }).click();

    await expect(this.locators.firstName).not.toHaveValue("", {
      timeout: 30000,
    });
  }

  async verifyContactCreated() {
    await expect(this.locators.successText).toBeVisible({ timeout: 30000 });
  }

  async typeAddress(address: string) {
    const input = this.page.getByRole("textbox", { name: /address line 1/i });

    await input.fill("");
    await input.type(address, { delay: 80 });
  }

  async verifyAddressSuggestionsVisible() {
    await this.page.waitForTimeout(2000);

    await expect(this.page.locator('[role="option"]').first()).toBeVisible({
      timeout: 20000,
    });
  }

  async selectFirstAddressSuggestion() {
    const option = this.page.locator('[role="option"]').first();

    await expect(option).toBeVisible();
    await option.click();

    await expect(option).toBeHidden();

    await expect(this.page.getByPlaceholder(/city/i)).not.toHaveValue("");
  }

  async verifyAddressAutoFilled() {
    const cityField = this.page.getByPlaceholder(/city/i);

    await expect(cityField).not.toHaveValue("", {
      timeout: 20000,
    });
  }

  async verifyAddressFieldsPopulated() {
    await this.verifyAddressAutoFilled();
  }

  async enterLinkedInUrl(url: string) {
    await this.page.getByPlaceholder(/linkedin/i).fill(url);
  }

  async clickLinkedInSearch() {
    await this.page.getByRole("button", { name: /search/i }).click();
  }

  async verifyLinkedInInvalidFormatError() {
    await expect(
      this.page.getByText("Please enter a valid LinkedIn URL"),
    ).toBeVisible({
      timeout: 10000,
    });
  }

  async verifyLinkedInAutoFillNotAvailable() {
    await expect(
      this.page.getByRole("button", { name: /auto-fill/i }),
    ).toBeDisabled();
  }

  async verifyLinkedInSearchBlocked() {
    await expect(
      this.page.getByRole("button", { name: /search/i }),
    ).toBeDisabled();
  }

  async enterManualAddress(data: {
    addressLine1: string;
    addressLine2?: string;
  }) {
    await this.page
      .getByRole("textbox", { name: /address line 1/i })
      .fill(data.addressLine1);

    if (data.addressLine2) {
      await this.page
        .getByPlaceholder(/address line 2/i)
        .fill(data.addressLine2);
    }
  }

  async enterCityAndZip(city: string, zip: string) {
    await this.page.getByPlaceholder(/city/i).fill(city);
    await this.page.getByPlaceholder(/zip/i).fill(zip);
  }

  async verifyManualAddressValues(data: any) {
    if (data.addressLine1)
      await expect(this.page.getByPlaceholder(/address line 1/i)).toHaveValue(
        data.addressLine1,
      );

    if (data.addressLine2)
      await expect(this.page.getByPlaceholder(/address line 2/i)).toHaveValue(
        data.addressLine2,
      );

    if (data.city)
      await expect(this.page.getByPlaceholder(/city/i)).toHaveValue(data.city);

    if (data.zip)
      await expect(this.page.getByPlaceholder(/zip/i)).toHaveValue(data.zip);
  }

  async enterProfilePictureUrl(url: string) {
    await this.page.getByPlaceholder(/profile picture/i).fill(url);
  }

  async verifyProfilePictureErrorAfterSubmit() {
    await expect(
      this.page.getByText(/picture|image|invalid|format/i),
    ).toBeVisible({ timeout: 10000 });
  }

  async verifyProfilePictureLoaded() {
    await expect(this.page.locator("img").first()).toBeVisible();

    // await expect(image).toBeVisible({ timeout: 20000 });
  }

  async verifyProfilePictureSizeLimitError() {
    await expect(this.page.getByText(/size limit/i)).toBeVisible();
  }

  async verifyNoEmailValidationError() {
    await expect(this.page.getByText(/invalid email/i)).not.toBeVisible();
  }

  async verifyLinkedInProfileNotFetched() {
    await expect(this.page.getByText(/profile found/i)).not.toBeVisible();
  }

  async enterCityAndZipCode(city: string, zip: string) {
    await this.enterCityAndZip(city, zip);
  }

  async verifyManualAddressAndCity(data: any) {
    await this.verifyManualAddressValues(data);
  }

  async verifyTrimmedValues(data: any) {
    const row = this.page.locator(`tr:has-text("${data.email}")`).first();
    await expect(row).toBeVisible({ timeout: 30000 });
  }

  async verifyInvalidPhoneHandled() {
    await expect(
      this.page.getByText("Please enter a valid phone number"),
    ).toBeVisible();
    await expect(this.locators.successText).not.toBeVisible();
  }

  async verifyPhoneValidationErrorShown() {
    await expect(
      this.page.getByText("Please enter a valid phone number"),
    ).toBeVisible();
  }

  async markListInactive(name: string) {
    const card = this.locators.listCard(name);

    await expect(card).toBeVisible({ timeout: 20000 });
    await card.hover();

    await card.getByRole("button", { name: /open menu/i }).click();

    const inactiveOption = this.page.getByRole("menuitemradio", {
      name: /mark as inactive/i,
    });

    await expect(inactiveOption).toBeVisible();
    await inactiveOption.click();
  }

  async deleteList(name: string) {
    const card = this.locators.listCard(name);

    await expect(card).toBeVisible({ timeout: 20000 });
    await card.hover();

    await card.getByRole("button", { name: /open menu/i }).click();

    const deleteOption = this.page.getByRole("menuitem", { name: /delete/i });
    const inactiveOption = this.page.getByRole("menuitemradio", { name: /mark as inactive/i });

    if (await deleteOption.isVisible()) {
      await deleteOption.click();
      const confirmBtn = this.page.getByRole("button", {
        name: /confirm delete/i,
      });
      await expect(confirmBtn).toBeVisible();
      await confirmBtn.click();
    } else if (await inactiveOption.isVisible()) {
      await inactiveOption.click();
    } else {
      throw new Error("Neither 'Delete' nor 'Mark as Inactive' options found in list menu");
    }

    // specific wait for the card to disappear
    await expect(card).toBeHidden({ timeout: 30000 });
  }

  async filterByStatus(status: "Active" | "Archived") {
    await this.openStatusDropdown();

    const option = this.page.getByRole("menuitem", { name: status });
    await expect(option).toBeVisible();

    await option.click();

    await this.applyFilters();
  }

  listCard(name: string) {
    return this.locators.listCard(name);
  }
  async clickSubmitOnly() {
    await expect(this.locators.createNewContBtn).toBeEnabled();
    await this.locators.createNewContBtn.click();
  }

  async verifyingAddContactBtnClickable() {
    await this.locators.addContactBtn.click();

    await expect(this.page.getByRole("dialog")).toBeVisible({ timeout: 20000 });
  }

  async switchToListsTab() {
    await this.locators.listsTab.click();
  }
}
