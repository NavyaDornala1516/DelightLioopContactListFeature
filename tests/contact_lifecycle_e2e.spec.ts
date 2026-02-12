import { test, expect } from "@playwright/test";
import { ContactListPage } from "../src/pages/ContactListPage";
import { ContactListDetailsPage } from "../src/pages/ContactListDetailsPage";
import { ContactFlows } from "../src/flows/ContactFlows";

test.describe("Contact Lifecycle E2E Test", () => {
    let contactListPage: ContactListPage;
    let contactListDetailsPage: ContactListDetailsPage;
    let contactFlows: ContactFlows;

    test.beforeEach(async ({ page }) => {
        test.setTimeout(120000);
        contactListPage = new ContactListPage(page);
        contactListDetailsPage = new ContactListDetailsPage(page);
        contactFlows = new ContactFlows(contactListPage);
        await contactListPage.goto();
        await expect(contactListPage.locators.addContactBtn).toBeVisible({ timeout: 60000 });
    });

    test("should complete full contact lifecycle: create contact, create list, import CSV, add to list", async ({ page }) => {
        test.setTimeout(180000);
        const timestamp = Date.now();
        const contactData = {
            firstName: `TestUser`,
            lastName: "Enterprise",
            email: `testuser_${timestamp}@example.com`,
            jobTitle: "QA Engineer",
            company: "Test Corp"
        };
        const listName = `E2E List ${timestamp}`;

        await test.step("Create a new Contact", async () => {
            await contactFlows.createContact(contactData);

            await expect(async () => {
                await contactListPage.searchContact(contactData.email);
                const grid = page.getByRole("grid", { name: "Contacts" }).first();
                await expect(grid).toBeVisible();
                await expect(grid.getByText(`${contactData.firstName} ${contactData.lastName}`)).toBeVisible({ timeout: 5000 });
            }).toPass({
                intervals: [1000, 2000, 5000],
                timeout: 60000
            });
        });

        await test.step("Create a new Contact List", async () => {
            await contactListPage.switchToListsTab();
            await contactFlows.createNewContactList(listName);
            await contactListPage.verifyListVisible(listName);
        });

        await test.step("Open List and Import CSV", async () => {
            await contactListPage.openList(listName);

            await expect(contactListDetailsPage.importCsvBtn).toBeVisible({ timeout: 10000 });

            await contactListDetailsPage.openImportCsvModal();
            await contactListDetailsPage.uploadCsv("test-data/contacts.csv");
            await contactListDetailsPage.completeCsvWizard();

            await contactListDetailsPage.waitForContactCountIncrease(0);
        });

        await test.step("Add created contact to the list", async () => {
            await contactListDetailsPage.addOneContact(contactData.email);

            await expect(contactListDetailsPage.getContactRowByEmail(contactData.email)).toBeVisible();
        });
    });
});
