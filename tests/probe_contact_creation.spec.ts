import { test, expect } from "../src/fixtures/baseFixture";
import * as fs from "fs";

test("Probe Contact Creation", async ({ contactListPage, page }) => {
    await contactListPage.goto();

    await contactListPage.locators.addContactBtn.click();
    await contactListPage.locators.createContactDialog.waitFor();

    const timestamp = Date.now();
    await contactListPage.fillForm({
        firstName: `Probe${timestamp}`,
        lastName: "User",
        email: `probe${timestamp}@example.com`
    });

    await contactListPage.locators.createNewContBtn.click();

    await page.waitForTimeout(2000);

    const content = await page.content();
    fs.writeFileSync("probe_contact_creation.html", content);

    console.log("Dumped HTML to probe_contact_creation.html");
});
