import { Page, Locator } from "@playwright/test";

export class ContactListLocators {
  constructor(private readonly page: Page) { }

  get heading() {
    return this.page.getByRole("heading", { name: "Contact Lists" });
  }
  get addContactBtn() {
    return this.page.getByRole("button", { name: /add contact/i }).first();
  }
  get createNewContactText() {
    return this.page
      .getByRole("heading", { name: /create new contact/i })
      .first();
  }
  get firstName() {
    return this.page.getByPlaceholder("Enter first name");
  }
  get lastName() {
    return this.page.getByPlaceholder("Enter last name");
  }
  get email() {
    return this.page.getByPlaceholder("Enter email address");
  }
  get phone() {
    return this.page.getByPlaceholder("Enter phone number");
  }
  get jobTitle() {
    return this.page.getByPlaceholder("Enter job title");
  }
  get company() {
    return this.page.getByPlaceholder("Enter company name");
  }
  get createNewContBtn() {
    return this.page
      .getByRole("dialog")
      .getByRole("button", { name: /create new contact/i })
      .first();
  }
  get closeIcon() {
    return this.page.getByRole("button", { name: /close/i });
  }
  get successText() {
    return this.page.getByText(/contact created successfully/i).first();
  }
  get newContactListBtn() {
    return this.page.getByRole("button", { name: /new contact list/i }).first();
  }
  get listNameInput() {
    return this.page.getByPlaceholder(/enter list name/i);
  }
  get createListBtn() {
    return this.page.getByRole("button", { name: /create list/i });
  }
  get listsTab() {
    return this.page.getByRole("radio", { name: /lists/i });
  }
  get allContactsTab() {
    return this.page.getByRole("radio", { name: /all contacts/i });
  }
  get searchInput() {
    return this.page.getByPlaceholder(/search contacts/i);
  }
  get listCountText() {
    return this.page.getByText(/\d+ contact lists/i).first();
  }
  get createContactDialog() {
    return this.page.getByRole("dialog");
  }

  listCard(name: string) {
    return this.page
      .locator(".grid > div")
      .filter({ has: this.page.getByRole("heading", { name, level: 3, exact: true }) })
      .first();
  }

  get listCards() {
    return this.page.locator(".grid > div").filter({ has: this.page.locator("h3") });
  }

  get applyFiltersBtn() {
    return this.page.getByRole("button", { name: "Apply Filters" });
  }
}
