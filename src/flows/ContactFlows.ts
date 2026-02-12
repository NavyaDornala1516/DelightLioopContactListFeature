import { expect } from "@playwright/test";
import { ContactListPage } from "../pages/ContactListPage";

export class ContactFlows {
  locators: any;
  constructor(private readonly contactListPage: ContactListPage) { }

  async createContact(data: {
    firstName: string;
    lastName: string;
    email: string;
    jobTitle?: string;
    company?: string;
    country?: string;
    state?: string;
    city?: string;
    zipCode?: string;
    notes?: string;
  }) {
    await this.contactListPage.openCreateContactPanel();
    await this.contactListPage.locators.createContactDialog.waitFor();
    await this.contactListPage.fillForm(data);
    await this.contactListPage.clickSubmitOnly();
    await expect(this.contactListPage.locators.successText).toBeVisible({ timeout: 30000 });
  }
  async submitFormSuccess() {
    await expect(this.locators.createNewContBtn).toBeEnabled();
    await this.locators.createNewContBtn.click();

    await expect(this.locators.successText).toBeVisible({
      timeout: 30000,
    });
  }
  async submitForm() {
    await expect(this.locators.createNewContBtn).toBeEnabled();
    await this.locators.createNewContBtn.click();
  }

  async createNewContactList(listName: string) {
    await this.contactListPage.openCreateContactListPanel();
    await this.contactListPage.fillListName(listName);
    await this.contactListPage.clickCreateList();
  }
}
