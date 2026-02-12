import { test as base, Page } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { DashboardPage } from "../pages/DashboardPage";
import { ContactListPage } from "../pages/ContactListPage";
import { ContactListDetailsPage } from "../pages/contactListDetailsPage";
import { EditContactPage } from "../pages/EditContactPage";
import { ContactFlows } from "../flows/contactFlows";

type MyFixtures = {
    loginPage: LoginPage;
    dashboardPage: DashboardPage;
    contactListPage: ContactListPage;
    contactListDetailsPage: ContactListDetailsPage;
    editContactPage: EditContactPage;
    contactFlows: ContactFlows;
    loggedInPage: Page;
};

export const test = base.extend<MyFixtures>({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
    dashboardPage: async ({ page }, use) => {
        await use(new DashboardPage(page));
    },
    contactListPage: async ({ page }, use) => {
        await use(new ContactListPage(page));
    },
    contactListDetailsPage: async ({ page }, use) => {
        await use(new ContactListDetailsPage(page));
    },
    editContactPage: async ({ page }, use) => {
        await use(new EditContactPage(page));
    },
    contactFlows: async ({ contactListPage }, use) => {
        await use(new ContactFlows(contactListPage));
    },

    loggedInPage: async ({ page }, use) => {
        await page.goto("/");
        await use(page);
    }
});

export { expect } from "@playwright/test";
