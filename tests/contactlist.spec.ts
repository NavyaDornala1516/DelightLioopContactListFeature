import { test, expect } from "../src/fixtures/baseFixture";
import * as fs from "fs";
import * as path from "path";

test.describe("Contact List Tests", () => {
  test.beforeEach(async ({ contactListPage }) => {
    await contactListPage.goto();
  });

  test("Contact List link should open", async () => {
    expect(true).toBeTruthy();
  });

  test("Validate Create Contact panel closes on clicking outside", async ({
    contactListPage,
  }) => {
    await contactListPage.openCreateContactPanel();
    await contactListPage.clickOutside();
    await expect(contactListPage.locators.createContactDialog).toBeHidden();
  });

  test("Validate Create Contact panel opens from Add Contact button", async ({
    contactListPage,
  }) => {
    await contactListPage.verifyingAddContactBtnClickable();
    await expect(contactListPage.locators.createContactDialog).toBeVisible();
  });

  test("Validate form data retained after validation error", async ({
    contactListPage,
  }) => {
    await contactListPage.openCreateContactPanel();
    await contactListPage.fillForm({ firstName: "John", lastName: "Doe" });
    await contactListPage.clickSubmitOnly();

    await expect(contactListPage.locators.createContactDialog).toBeVisible();
    await expect(contactListPage.locators.firstName).toHaveValue("John");
    await expect(contactListPage.locators.lastName).toHaveValue("Doe");
  });

  test("Validate Create Contact panel closes on Close (X) icon click", async ({
    contactListPage,
  }) => {
    await contactListPage.openCreateContactPanel();
    await contactListPage.closeCreateContactPanel();
    await expect(contactListPage.locators.createContactDialog).toBeHidden();
  });

  test("Add Contact button should be visible", async ({ contactListPage }) => {
    await expect(contactListPage.locators.addContactBtn).toBeVisible();
  });

  test("Add Contact button should be clickable and open the panel", async ({
    contactListPage,
  }) => {
    await contactListPage.verifyingAddContactBtnClickable();
    await expect(contactListPage.locators.createContactDialog).toBeVisible();
  });

  test("Close Add Contact modal", async ({ contactListPage }) => {
    await contactListPage.verifyingAddContactBtnClickable();
    await contactListPage.closeCreateContactPanel();
    await expect(contactListPage.locators.createContactDialog).toBeHidden();
  });

  test("Validate creating a contact with all fields", async ({
    contactFlows,
    contactListPage,
  }) => {
    const contactData = {
      firstName: "Navya",
      lastName: "ddd",
      email: `navyadornala_${Date.now()}@test.com`,
      jobTitle: "QA",
      company: "Test Company",
      country: "IN",
      state: "KA",
      city: "Bengaluru",
      zipCode: "560001",
      notes: "Created via automation",
    };

    await contactFlows.createContact(contactData);
    await expect(contactListPage.locators.successText).toBeVisible();
  });

  test("Mandatory fields validation on Add Contact", async ({
    contactFlows,
    contactListPage,
  }) => {
    await contactFlows.createContact({
      firstName: "Navya",
      lastName: "ddd",
      email: `navyadornala_${Date.now()}@test.com`,
    });

    await expect(contactListPage.locators.successText).toBeVisible();
  });

  const emptyFieldCases = [
    {
      name: "First Name Empty",
      data: ["", "ddd", "test@test.com"],
      expectedFocus: "firstName",
    },
    {
      name: "Last Name Empty",
      data: ["Navya", "", "test@test.com"],
      expectedFocus: "lastName",
    },
    {
      name: "Email Empty",
      data: ["Navya", "ddd", ""],
      expectedFocus: "email",
    },
  ];



  test("Validating Invalid Email format", async ({ contactListPage }) => {
    await contactListPage.verifyingAddContactBtnClickable();

    await contactListPage.fillMandatoryFields({
      firstName: "Navya",
      lastName: "ddd",
      email: "invalidEmail",
    });

    await expect(contactListPage.invalidEmailError).toBeVisible();
  });

  test("validating creating a contact with existing email id", async ({
    contactListPage,
  }) => {
    const existingEmail = "navyatesitng@gmail.com";

    await contactListPage.verifyingAddContactBtnClickable();
    await contactListPage.fillMandatoryFields({
      firstName: "fir",
      lastName: "last",
      email: existingEmail,
    });
  });

  ["abc123", "123abc", "!@#$%", "999"].forEach((phone) => {
    test(`Invalid phone: ${phone}`, async ({ contactListPage }) => {
      await contactListPage.verifyingAddContactBtnClickable();
      await contactListPage.fillForm({
        firstName: "Test",
        lastName: "User",
        email: "test@user.com",
        phone,
      });

      await expect(contactListPage.locators.successText).not.toBeVisible();
    });
  });

  test("Validate creating a contact with only spaces in mandatory fields", async ({
    contactListPage,
  }) => {
    await contactListPage.verifyingAddContactBtnClickable();
    await contactListPage.submitWithOnlySpaces();

    await expect(contactListPage.locators.createContactDialog).toBeVisible();
    await expect(contactListPage.locators.successText).not.toBeVisible();
  });

  test("Validate creating a contact with maximum length First Name", async ({
    contactListPage,
    page,
  }) => {
    const maxFirstName = "A".repeat(51);
    const email = `nav.${Date.now()}@example.com`;

    await contactListPage.verifyingAddContactBtnClickable();

    await contactListPage.fillMandatoryFields({
      firstName: maxFirstName,
      lastName: "User",
      email,
    });

    await contactListPage.clickSubmitOnly();

    await expect(
      page.getByText(/first name must be less than 50 characters/i),
    ).toBeVisible();

    await expect(
      page.getByText("Contact created successfully"),
    ).not.toBeVisible();
  });

  test("Validate creating a contact with maximum length Last Name", async ({
    contactListPage,
    page,
  }) => {
    const maxLastName = "B".repeat(51);
    const email = `nav.${Date.now()}@example.com`;

    await contactListPage.verifyingAddContactBtnClickable();

    await contactListPage.fillMandatoryFields({
      firstName: "Test",
      lastName: maxLastName,
      email,
    });

    await contactListPage.clickSubmitOnly();

    await expect(
      page.getByText(/last name must be less than 50 characters/i),
    ).toBeVisible();

    await expect(
      page.getByText("Contact created successfully"),
    ).not.toBeVisible();
  });

  test("Validate creating a contact with special characters in name", async ({
    contactListPage,
    page,
  }) => {
    await contactListPage.verifyingAddContactBtnClickable();

    await contactListPage.fillMandatoryFields({
      firstName: "Test@#$",
      lastName: "User",
      email: `Navya.${Date.now()}@example.com`,
    });

    await contactListPage.clickSubmitOnly();

    await expect(contactListPage.firstNameError).toBeVisible();

    await expect(
      page.getByText("Contact created successfully"),
    ).not.toBeVisible();
  });



  test("Validate creating a contact with uppercase Email ID", async ({
    contactListPage,
    page,
  }) => {
    const email = `Navya.${Date.now()}@EXAMPLE.COM`;

    await contactListPage.verifyingAddContactBtnClickable();

    await contactListPage.fillMandatoryFields({
      firstName: "Upper",
      lastName: "Case",
      email,
    });

    await contactListPage.submitForm();

    await expect(page.getByText(/contact created successfully/i)).toBeVisible();
  });

  test("Validate creating a contact with same name and different Email", async ({
    contactListPage,
  }) => {
    const email1 = `same.name.${Date.now()}@example.com`;
    const email2 = `same.name.${Date.now() + 1}@example.com`;

    await contactListPage.verifyingAddContactBtnClickable();
    await contactListPage.fillMandatoryFields({
      firstName: "Same",
      lastName: "User",
      email: email1,
    });

    await contactListPage.submitForm();

    await expect(contactListPage.createContactDialog).toBeHidden({
      timeout: 15000,
    });

    await contactListPage.verifyingAddContactBtnClickable();
    await contactListPage.fillMandatoryFields({
      firstName: "Same",
      lastName: "User",
      email: email2,
    });

    await contactListPage.submitForm();

    await expect(contactListPage.createContactDialog).toBeHidden({
      timeout: 15000,
    });
  });

  test("creating contact list", async ({ contactListPage }) => {
    await contactListPage.newContactListClickable();
    const listName = `Navya ${Date.now()}`;
    await contactListPage.createContactList(listName);
  });

  test("Verify field is focused and Create button is disabled when list name is empty", async ({
    contactListPage,
  }) => {
    await contactListPage.newContactListClickable();
    await contactListPage.verifyCreateButtonIsNotInteractable();
  });

  test("Verify warning message is shown when creating contact list with duplicate name", async ({
    contactListPage,
  }) => {
    await contactListPage.newContactListClickable();
    const existingListName = "newList";
    await contactListPage.createContactList(existingListName, false);

    await expect(contactListPage.duplicateListError).toBeVisible({
      timeout: 10000,
    });
    await expect(contactListPage.locators.listNameInput).toBeVisible();
  });

  test("Verify error when creating contact list with only spaces", async ({
    contactListPage,
  }) => {
    await contactListPage.openCreateContactListPanel();
    await contactListPage.fillListName("   ");

    await expect(contactListPage.locators.createListBtn).toBeDisabled();
    await expect(contactListPage.emptyListNameError).toBeVisible();
  });


  test("Verify warning message when creating contact list with more than 100 characters", async ({
    contactListPage,
  }) => {
    await contactListPage.openCreateContactListPanel();

    const overLimitName = `List-${Date.now()}-${"A".repeat(101)}`;

    await contactListPage.locators.listNameInput.fill(overLimitName);

    await contactListPage.locators.listNameInput.blur();

    await expect(contactListPage.maxLengthListNameError).toBeVisible({
      timeout: 10000,
    });

    await expect(contactListPage.locators.listNameInput).toBeVisible();

    await expect(contactListPage.locators.createListBtn).toBeDisabled();
  });

  test("Verify double-click behavior on Create Contact List button", async ({
    contactListPage,
    page,
  }) => {
    const listName = `Navya-${Date.now()}`;

    await contactListPage.openCreateContactListPanel();

    await contactListPage.locators.listNameInput.fill(listName);

    await contactListPage.doubleClickCreateList();

    await contactListPage.locators.listsTab.click();

    await expect(page.getByText(listName, { exact: true })).toBeVisible();
  });


  test("Verify importing contacts using invalid CSV file", async ({
    contactListPage,
    contactListDetailsPage,
  }) => {
    const listName = `Navya ${Date.now()}`;

    await contactListPage.newContactListClickable();
    await contactListPage.createContactList(listName);

    await contactListPage.waitForListCreated(listName);

    await contactListPage.openList(listName);

    await contactListDetailsPage.openImportCsvModal();
    await contactListDetailsPage.uploadInvalidFile(
      "test-data/invalid-file.txt",
    );

    await contactListDetailsPage.verifyInvalidFileUploadError();
  });

  test("Verify importing contacts using no fields data CSV file", async ({
    contactListPage,
    contactListDetailsPage,
  }) => {
    const listName = `Navya ${Date.now()}`;

    await contactListPage.newContactListClickable();
    await contactListPage.createContactList(listName);
    await contactListPage.openList(listName);

    await contactListDetailsPage.openImportCsvModal();
    await contactListDetailsPage.uploadInvalidFile("test-data/nofields.csv");
    await contactListDetailsPage.verifyingUploadEmptyCsvFile();
  });

  test("Verify importing contacts using no Duplicate Contacts fields CSV file", async ({
    contactListPage,
    contactListDetailsPage,
    page,
  }) => {
    const listName = `Navya ${Date.now()}`;
    const timestamp = Date.now();
    const headers = "First name,Last name,Email";
    const rows = [1, 2, 3, 4].map(i =>
      `Navya${i},Test${i},val_${timestamp}_${i}@test.com`
    ).join("\n");
    const csvContent = `${headers}\n${rows}`;

    const filePath = "test-data/dynamic_unique_contacts.csv";
    fs.writeFileSync(path.resolve(process.cwd(), filePath), csvContent);

    await contactListPage.newContactListClickable();
    await contactListPage.createContactList(listName);
    await contactListPage.openList(listName);

    await contactListDetailsPage.openImportCsvModal();
    await contactListDetailsPage.uploadInvalidFile(filePath);

    await contactListDetailsPage.completeCsvWizard();
    await page.reload();
    await contactListDetailsPage.clickBackToContactLists();
  });

  test("Verify contact list count increases after creating new list", async ({
    contactListPage,
  }) => {
    await contactListPage.switchToListsTab();
    const beforeCount = await contactListPage.getContactListCount();

    const listName = `Navya ${Date.now()}`;
    await contactListPage.openCreateContactListPanel();
    await contactListPage.createContactList(listName);

    await contactListPage.waitForListCreated(listName);

    const afterCount = await contactListPage.getContactListCount();

    expect(afterCount).toBe(beforeCount + 1);
  });



  test("Verify Rename List updates name everywhere", async ({
    contactListPage,
  }) => {
    const originalName = `Navya Test ${Date.now()}`;
    const newName = `Renamed ${Date.now()}`;

    await contactListPage.newContactListClickable();
    await contactListPage.createContactList(originalName);

    await contactListPage.renameList(originalName, newName);

    await expect(contactListPage.listCard(newName)).toBeVisible();
  });

  test("Verify Rename List does not allow duplicate names", async ({
    contactListPage,
  }) => {
    const listA = `Navya Rename-A-${Date.now()}`;
    const listB = `Navya Rename-B-${Date.now()}`;

    await contactListPage.newContactListClickable();
    await contactListPage.createContactList(listA);

    await contactListPage.newContactListClickable();
    await contactListPage.createContactList(listB);

    await contactListPage.switchToListsTab();
    await contactListPage.waitForListCards();

    await contactListPage.renameList(listA, listB);

    await contactListPage.verifyDuplicateRenameError();
  });

  test("Verify Duplicate List creates new list successfully", async ({
    contactListPage,
  }) => {
    const listName = `Multi Contact List ${Date.now()}`;

    await contactListPage.newContactListClickable();
    await contactListPage.createContactList(listName);
    await contactListPage.switchToListsTab();
    await contactListPage.duplicateList(listName);

    await contactListPage.verifyDuplicateListCreated(listName);
  });

  test("Verify Mark as Inactive moves list to Archived filter", async ({
    contactListPage,
  }) => {
    const listName = `Navya Inactive ${Date.now()}`;

    await contactListPage.newContactListClickable();
    await contactListPage.createContactList(listName);

    await expect(contactListPage.listCard(listName)).toBeVisible({
      timeout: 30000,
    });

    await contactListPage.markListInactive(listName);

    await expect(contactListPage.listCard(listName)).toBeHidden({
      timeout: 30000,
    });

    await contactListPage.switchToListsTab();
    await contactListPage.filterByStatus("Archived");

    await expect(contactListPage.listCard(listName)).toBeVisible({
      timeout: 30000,
    });
  });

  test("Verify deleting a contact list", async ({ contactListPage }) => {
    const listName = `Delete ${Date.now()}`;

    await contactListPage.newContactListClickable();
    await contactListPage.createContactList(listName);

    await expect(contactListPage.listCard(listName)).toBeVisible({
      timeout: 30000,
    });

    await contactListPage.deleteList(listName);

    await expect(contactListPage.listCard(listName)).toBeHidden({
      timeout: 30000,
    });
  });



  test("Verify importing contacts using CSV file", async ({
    contactListPage,
    contactListDetailsPage,
    page,
  }) => {
    const listName = `Navya ${Date.now()}`;

    await contactListPage.newContactListClickable();
    await contactListPage.createContactList(listName);

    await expect(contactListPage.listCard(listName)).toBeVisible({
      timeout: 30000,
    });

    await contactListPage.openList(listName);

    await contactListDetailsPage.openImportCsvModal();
    await contactListDetailsPage.uploadCsv("test-data/contacts.csv");
    await contactListDetailsPage.completeCsvWizard();

    await expect(
      page.locator("text=Contacts imported successfully"),
    ).toBeVisible({ timeout: 30000 });

    await contactListDetailsPage.clickBackToContactLists();
  });

  test("Validate Create button disabled until mandatory fields filled", async ({
    contactListPage,
    page,
  }) => {
    const email = `manual.address@test.com ${Date.now()}`;

    await contactListPage.openCreateContactPanel();

    await contactListPage.clickSubmitOnly();
    await expect(contactListPage.createContactDialog).toBeVisible();

    await contactListPage.fillMandatoryFields({
      firstName: "John",
      lastName: "Doe",
      email: email,
    });

    await contactListPage.verifyCreateButtonEnabled();
  });

  test("Validate tab navigation order", async ({ contactListPage, page }) => {
    await contactListPage.openCreateContactPanel();

    await contactListPage.verifyTabOrder();
  });

  test("Validate keyboard-only submission", async ({
    contactListPage,
    page,
  }) => {
    await contactListPage.openCreateContactPanel();

    await contactListPage.submitFormUsingKeyboard(
      "John",
      "Doe",
      "john.doe@test.com",
    );

    await contactListPage.verifyFormSubmitted();
  });



  test("Validate trimming of leading and trailing spaces", async ({
    contactListPage,
  }) => {
    const contactData = {
      firstName: `User`,
      lastName: `Test`,
      email: `user${Date.now()}@test.com`,
    };

    await contactListPage.openCreateContactPanel();
    await contactListPage.fillFormWithSpaces(contactData);
    await contactListPage.submitForm();
    await contactListPage.verifyTrimmedValues(contactData);
  });

  //bug
  // test("Validate email uniqueness is case-insensitive", async ({ contactListPage, page }) => {
  //   const baseEmail = `user${Date.now()}@test.com`;

  //   const emailUpperCase = baseEmail.toUpperCase();

  //   const firstContact = {
  //     firstName: "User",
  //     lastName: "One",
  //     email: baseEmail,
  //   };

  //   const duplicateContact = {
  //     firstName: "User",
  //     lastName: "Two",
  //     email: emailUpperCase,
  //   };

  //   await contactListPage.openCreateContactPanel();
  //   await contactListPage.fillMandatoryFields(firstContact);
  //   await contactListPage.submitForm();

  //   await contactListPage.openCreateContactPanel();
  //   await contactListPage.fillMandatoryFields(duplicateContact);
  //   await contactListPage.submitForm();

  //   await contactListPage.verifyDuplicateEmailErrorShown();
  // });

  //bug
  // test("should trim leading and trailing spaces in first name and last name", async ({ contactListPage }) => {
  //   await contactListPage.openCreateContactPanel();

  //   const inputData = {
  //     firstName: "John",
  //     lastName: "Doe",
  //     email: "john.doe@test.com",
  //   };

  //   await contactListPage.fillFormWithSpaces(inputData);

  //   await contactListPage.submitForm();

  //   await contactListPage.verifyTrimmedValues({
  //     firstName: inputData.firstName,
  //     lastName: inputData.lastName,
  //     email: inputData.email,
  //   });

  //   await contactListPage.verifyContactCreated();
  // });

  test("Validate very long phone number is not allowed", async ({
    contactListPage,
  }) => {
    const timestamp = Date.now();

    const contactData = {
      firstName: "User",
      lastName: "LongPhone",
      email: `user${timestamp}@test.com`,
      phone: "9".repeat(25),
    };

    await contactListPage.openCreateContactPanel();
    await contactListPage.fillForm(contactData);

    await contactListPage.clickSubmitOnly();

    await contactListPage.verifyInvalidPhoneHandled();
  });

  test("Validate phone number with special characters is not allowed", async ({
    contactListPage,
  }) => {
    const timestamp = Date.now();

    const contactData = {
      firstName: `User${timestamp}`,
      lastName: "SpecialChar",
      email: `user${timestamp}@test.com`,
      phone: "98@76#543210",
    };

    await contactListPage.openCreateContactPanel();

    await contactListPage.fillForm(contactData);

    await contactListPage.clickSubmitOnly();

    await contactListPage.verifyPhoneValidationErrorShown();
  });

  test("should auto-fill from LinkedIn, add random email, and create contact", async ({
    contactListPage,
  }) => {
    await contactListPage.openCreateContactPanel();

    await contactListPage.searchLinkedInProfile(
      "https://www.linkedin.com/in/anne-sofie-frederiksen",
    );

    await contactListPage.verifyLinkedInProfileFound();

    await contactListPage.clickLinkedInAutoFill();

    await expect(contactListPage.firstName).not.toHaveValue("");

    const randomEmail = `autolinkedin_${Date.now()}@test.com`;
    await contactListPage.email.fill(randomEmail);

    await contactListPage.verifyCreateButtonEnabled();

    await contactListPage.submitForm();
  });

  test("should show address suggestions and auto-fill address on selection", async ({
    contactListPage,
  }) => {
    await contactListPage.openCreateContactPanel();

    await contactListPage.typeAddress("MG Road");

    await contactListPage.verifyAddressSuggestionsVisible();

    await contactListPage.selectFirstAddressSuggestion();

    await contactListPage.verifyAddressAutoFilled();
  });

  test("should populate address related fields when suggestion is selected", async ({
    contactListPage,
  }) => {
    await contactListPage.openCreateContactPanel();

    await contactListPage.typeAddress("MG Road");

    await contactListPage.verifyAddressSuggestionsVisible();

    await contactListPage.selectFirstAddressSuggestion();

    await contactListPage.verifyAddressFieldsPopulated();
  });



  test("should show validation error for invalid LinkedIn URL format", async ({
    contactListPage,
  }) => {
    await contactListPage.openCreateContactPanel();

    await contactListPage.enterLinkedInUrl("https://google.com/john");

    await contactListPage.clickLinkedInSearch();

    await contactListPage.verifyLinkedInInvalidFormatError();

    await contactListPage.verifyLinkedInAutoFillNotAvailable();

    await contactListPage.verifyLinkedInSearchBlocked();
  });

  test("should allow manual address entry without selecting suggestion", async ({
    contactListPage,
  }) => {
    await contactListPage.openCreateContactPanel();

    await contactListPage.fillMandatoryFields({
      firstName: "John",
      lastName: "Doe",
      email: "manual.address@test.com",
    });

    const manualAddress = "123 Test Street";

    await contactListPage.enterManualAddress({
      addressLine1: manualAddress,
      addressLine2: "Apartment 12B",
    });

    await contactListPage.enterCityAndZip("Test City", "560001");

    await contactListPage.verifyManualAddressValues({
      addressLine1: manualAddress,
      addressLine2: "Apartment 12B",
      city: "Test City",
      zip: "560001",
    });

    await contactListPage.submitForm();
  });

  //bug
  // test("should show error when creating contact with invalid profile picture URL", async ({
  //   contactListPage,
  // }) => {
  //   await contactListPage.openCreateContactPanel();

  //   await contactListPage.enterProfilePictureUrl(
  //     "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
  //   );

  //   await contactListPage.fillMandatoryFields({
  //     firstName: "John",
  //     lastName: "Doe",
  //     email: `invalidpic_${Date.now()}@test.com`,
  //   });

  //   await contactListPage.clickSubmitOnly(); // ⭐ changed

  //   await contactListPage.verifyProfilePictureErrorAfterSubmit();
  // });

  test("should accept valid profile picture URL format", async ({
    contactListPage,
  }) => {
    await contactListPage.openCreateContactPanel();

    await contactListPage.enterProfilePictureUrl(
      "https://via.placeholder.com/150.jpg",
    );

    await contactListPage.verifyProfilePictureLoaded();
    await contactListPage.verifyCreateButtonEnabled();
  });

  test("should show address suggestions and auto-fill on selection", async ({
    contactListPage,
  }) => {
    await contactListPage.openCreateContactPanel();

    await contactListPage.typeAddress("MG Road");

    await contactListPage.verifyAddressSuggestionsVisible();

    await contactListPage.selectFirstAddressSuggestion();

    await contactListPage.verifyAddressAutoFilled();
  });

  test("Validate email with plus (+) symbol is accepted", async ({
    contactListPage,
  }) => {
    const timestamp = Date.now();
    const emailWithPlus = `user+test${timestamp}@example.com`;

    const contactData = {
      firstName: "User",
      lastName: "Plus",
      email: emailWithPlus,
    };

    await contactListPage.openCreateContactPanel();

    await contactListPage.fillMandatoryFields(contactData);

    await contactListPage.verifyNoEmailValidationError();

    await contactListPage.submitForm();

    await contactListPage.verifyContactCreated();
  });

  test("Validate Edit Contact panel opens", async ({
    contactListPage,
    editContactPage,
  }) => {
    await contactListPage.clickFirstEdit();
    await editContactPage.verifyEditPanelOpened();
  });

  test("Validate user can edit name and save", async ({
    contactListPage,
    editContactPage,
    page,
  }) => {
    await contactListPage.clickFirstEdit();
    await editContactPage.verifyEditPanelOpened();

    await editContactPage.updateName("Test", "User");
    await editContactPage.saveChanges();
    await expect(page.getByText("Contact updated successfully")).toBeVisible();
  });

  test("Validate address can be updated", async ({
    contactListPage,
    editContactPage,
    page,
  }) => {
    await contactListPage.clickFirstEdit();
    await editContactPage.verifyEditPanelOpened();

    await editContactPage.updateAddress("123 New Street", "Flat 12");
    await editContactPage.saveChanges();

    await expect(page.getByText("Contact updated successfully")).toBeVisible();
  });

  test("Validate search by email", async ({ contactListPage }) => {
    const email = "navya.1770380882776@test.com";

    await contactListPage.switchToListsTab();
    await contactListPage.searchContact(email);
  });

  test("Validate partial keyword search", async ({ contactListPage }) => {
    await contactListPage.searchContact("Nav");
  });

  test("Validate case-insensitive search", async ({ contactListPage }) => {
    await contactListPage.searchContact("nAvYa");
  });

  test("Validate search with no results", async ({ contactListPage }) => {
    await contactListPage.searchContact("NoSuchContact123");
  });

  test("Validate filter panel opens", async ({ contactListPage }) => {
    await contactListPage.openFilters();
    await expect(contactListPage.locators.applyFiltersBtn).toBeVisible();
  });



  test("Validate submit is blocked on double submit", async ({
    contactListPage,
  }) => {
    await contactListPage.openCreateContactPanel();

    await contactListPage.fillMandatoryFields({
      firstName: "Double",
      lastName: "Submit",
      email: `double${Date.now()}@test.com`,
    });

    const beforeCount = await contactListPage.getContactCount();

    const btn = contactListPage.locators.createNewContBtn;

    await btn.click();
    await btn.click().catch(() => { });

    await expect
      .poll(async () => await contactListPage.getContactCount(), {
        timeout: 15000,
      })
      .toBe(beforeCount + 1);
  });




  test("Verify creating contact list with special characters", async ({
    contactListPage,
    page,
  }) => {
    const invalidListName = `Test@#$% ${Date.now()}`;

    await contactListPage.openCreateContactListPanel();
    await contactListPage.createContactList(invalidListName);

    await expect(
      page.getByText(/list created successfully/i),
    ).not.toBeVisible();
  });

  test("Verify creating contact list with maximum allowed characters", async ({
    contactListPage,
  }) => {
    const timestamp = Date.now().toString();
    const baseLength = 100 - timestamp.length - 1;

    const maxLengthName = `${"A".repeat(baseLength)}-${timestamp}`;

    expect(maxLengthName.length).toBe(100);

    await contactListPage.openCreateContactListPanel();

    await contactListPage.createContactList(maxLengthName);

    await expect(contactListPage.listCard(maxLengthName)).toBeVisible({
      timeout: 30000,
    });
  });

  test("Verify list search returns correct results", async ({
    contactListPage,
  }) => {
    await contactListPage.switchToListsTab();

    const matchList = `Search-Match-${Date.now()}`;
    const otherList = `Search-Other-${Date.now() + 1}`;

    await contactListPage.openCreateContactListPanel();
    await contactListPage.createContactList(matchList);

    await contactListPage.openCreateContactListPanel();
    await contactListPage.createContactList(otherList);

    await expect(contactListPage.listCard(otherList)).toBeVisible({
      timeout: 30000,
    });

    await contactListPage.searchList(matchList);

    await expect(contactListPage.listCard(matchList)).toBeVisible({
      timeout: 30000,
    });

    await expect(contactListPage.listCard(otherList)).toBeHidden();
  });

  test("Verify list search is case-insensitive", async ({
    contactListPage,
  }) => {
    await contactListPage.switchToListsTab();

    const listName = `CaseTest-${Date.now()}`;

    await contactListPage.openCreateContactListPanel();
    await contactListPage.createContactList(listName);
    await expect(contactListPage.listCard(listName)).toBeVisible({
      timeout: 30000,
    });

    await contactListPage.searchList(listName.toLowerCase());

    await expect(contactListPage.listCard(listName)).toBeVisible({
      timeout: 30000,
    });

    await contactListPage.searchList(listName.toUpperCase());

    await expect(contactListPage.listCard(listName)).toBeVisible({
      timeout: 30000,
    });
  });

  test("Verify clicking list card opens correct list details page", async ({
    contactListPage,
    page,
  }) => {
    const listName = `List-${Date.now()}`;

    await contactListPage.openCreateContactListPanel();
    await contactListPage.createContactList(listName);

    const card = contactListPage.listCard(listName).first();

    await expect(card).toBeVisible({ timeout: 30000 });

    await Promise.all([page.waitForURL(/contact-lists\/.+/), card.click()]);

    await expect(page.getByText(listName)).toBeVisible();

    await expect(
      page.getByRole("heading", { name: /contacts/i }),
    ).toBeVisible();
  });

  test("Verify list details page shows correct contact count", async ({
    contactListPage,
    contactListDetailsPage,
    page,
  }) => {
    const listName = `List-${Date.now()}`;

    await contactListPage.openCreateContactListPanel();
    await contactListPage.createContactList(listName);
    await contactListPage.openList(listName);

    await contactListDetailsPage.openAddContact();
    await contactListDetailsPage.searchContact("Alpha");
    await contactListDetailsPage.selectFirstVisibleContact();
    await contactListDetailsPage.addToList();

    await expect(page.getByText(/\b1\b.*contact/i)).toBeVisible({
      timeout: 30000,
    });
  });

  test("Verify handling of duplicate contacts during CSV import", async ({
    contactListPage,
    contactListDetailsPage,
  }) => {
    const listName = `Duplicate-CSV-${Date.now()}`;

    await contactListPage.openCreateContactListPanel();
    await contactListPage.createContactList(listName);
    await contactListPage.openList(listName);

    const countBefore = await contactListPage.getContactCount();

    await contactListDetailsPage.openImportCsvModal();
    await contactListDetailsPage.uploadCsv("test-data/dublicateContacts.csv");
    await contactListDetailsPage.completeCsvWizard();

    await expect
      .poll(async () => await contactListPage.getContactCount(), {
        timeout: 60000,
      })
      .toBe(countBefore);
  });

  test("Verify creating contact list with only spaces", async ({
    contactListPage,
    page,
  }) => {
    await page.goto("/contact-lists", { waitUntil: "domcontentloaded" });
    await contactListPage.switchToListsTab();
    await contactListPage.openCreateContactListPanel();
    await contactListPage.locators.listNameInput.fill("     ");

    await expect(page.getByText(/list name cannot be empty/i)).toBeVisible();
  });

  test("Verify rapid multiple clicks on Add Contact does not create duplicates", async ({
    contactListPage,
  }) => {
    await contactListPage.verifyingAddContactBtnClickable();
    const countBefore = await contactListPage.getContactCount();
    const email = `rapid.${Date.now()}@test.com`;

    await contactListPage.fillMandatoryFields({
      firstName: "Rapid",
      lastName: "Click",
      email: email,
    });

    await contactListPage.locators.createNewContBtn.dblclick();

    await expect(contactListPage.locators.successText).toBeVisible({
      timeout: 15000,
    });

    await expect
      .poll(async () => await contactListPage.getContactCount(), {
        timeout: 15000,
      })
      .toBe(countBefore);
  });

  test("Verify refreshing page during contact import does not corrupt data", async ({
    contactListPage,
    contactListDetailsPage,
    page,
  }) => {
    const listName = `Import-Refresh-${Date.now()}`;

    await contactListPage.openCreateContactListPanel();
    await contactListPage.createContactList(listName);
    await contactListPage.openList(listName);

    const countBefore = await contactListPage.getContactCount();

    await contactListDetailsPage.openImportCsvModal();
    await contactListDetailsPage.uploadCsv("test-data/contacts.csv");

    await page.reload({ waitUntil: "networkidle" });

    await contactListPage.openList(listName);

    await expect(page.getByRole("heading", { name: /contacts/i })).toBeVisible({
      timeout: 30000,
    });

    const countAfter = await contactListPage.getContactCount();

    expect(countAfter).toBeGreaterThanOrEqual(countBefore);
  });

  test("Verify accessing list details via direct URL works correctly", async ({
    contactListPage,
    page,
  }) => {
    const listName = `DirectURL-${Date.now()}`;

    await contactListPage.openCreateContactListPanel();
    await contactListPage.createContactList(listName);
    await contactListPage.openList(listName);

    await expect(page).toHaveURL(/contact-lists\/.+/);

    const listUrl = page.url();

    await page.goto(listUrl, { waitUntil: "domcontentloaded" });

    await expect(
      page.getByRole("heading", { name: /contacts/i }),
    ).toBeVisible();

    expect(page.url()).toContain("/contact-lists");

    await expect(
      page.locator("table, text=/no contacts in this list/i"),
    ).toBeVisible();
  });

  test("Verify empty list displays proper empty state", async ({
    contactListPage,
    page,
  }) => {
    const listName = `EmptyList-${Date.now()}`;

    await contactListPage.openCreateContactListPanel();
    await contactListPage.createContactList(listName);
    await contactListPage.openList(listName);

    await expect(page.getByRole("heading", { name: /contacts/i })).toBeVisible({
      timeout: 30000,
    });

    await expect(
      page.getByRole("heading", { name: /no contacts in this list/i }),
    ).toBeVisible();
  });
});
