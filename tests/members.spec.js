import { test, expect } from "@playwright/test";
import { memberPages, memberPath } from "../src/data/memberPages.js";
import { openPage, downloadText } from "./helpers.js";

test("every Members & Roles item has a working sidebar link and a distinct screen", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/account/members/team-starter");
  for (const item of memberPages) {
    await openPage(page, item.page);
    await expect(page).toHaveURL(new RegExp(`${memberPath(item)}$`));
    await expect(page.locator("h1")).toHaveText(item.page);
    await expect(
      page
        .locator(
          ".members-page > .card, .members-page .members-stats, .members-page .members-two-columns, .members-page .members-role-grid",
        )
        .first(),
    ).toBeVisible();
  }
  await openPage(page, "API keys");
  await expect(page.locator("h1")).toHaveText("API keys");
  expect(errors).toEqual([]);
});

test("teams can be created, assigned members, edited and archived across views", async ({
  page,
}) => {
  await page.goto("/account/members/team-starter");
  await page
    .getByRole("button", { name: "Create new team", exact: true })
    .click();
  const editor = page.getByRole("dialog", { name: "Team editor", exact: true });
  await editor.getByLabel("Team name", { exact: true }).fill("Design systems");
  await editor
    .getByLabel("Description", { exact: true })
    .fill("A consistent experience across the store.");
  await editor
    .getByRole("button", { name: "Create team", exact: true })
    .click();
  await expect(page.locator("h1")).toHaveText("Teams");
  const teamRow = page.getByRole("row").filter({ hasText: "Design systems" });
  await expect(teamRow).toContainText("0 members");
  await page.screenshot({
    path: "test-results/members-teams-desktop.png",
    fullPage: true,
  });
  await teamRow
    .getByRole("link", { name: "Design systems", exact: true })
    .click();
  await expect(page.locator("h1")).toHaveText("Team Info");
  await page
    .getByLabel("Description", { exact: true })
    .fill("Design foundations for every team.");
  await page.getByLabel("Active team", { exact: true }).uncheck();
  await page
    .getByRole("button", { name: "Save team settings", exact: true })
    .click();
  await page.reload();
  await expect(page.getByLabel("Description", { exact: true })).toHaveValue(
    "Design foundations for every team.",
  );
  await expect(page.getByText("Archived team", { exact: true })).toBeVisible();
  await openPage(page, "Teams");
  await page.getByLabel("Only active teams").check();
  await expect(teamRow).toHaveCount(0);
  await page.getByLabel("Only active teams").uncheck();
  await openPage(page, "Team Members");
  await page
    .getByRole("button", { name: "Invite member", exact: true })
    .click();
  const member = page.getByRole("dialog", {
    name: "Member editor",
    exact: true,
  });
  await member.getByLabel("Full name").fill("Taylor Morgan");
  await member.getByLabel("Email address").fill("taylor@example.com");
  await member
    .getByLabel("Member team")
    .selectOption({ label: "Design systems (archived)" });
  await member
    .getByRole("button", { name: "Save invitation", exact: true })
    .click();
  await openPage(page, "Team Info");
  await expect(page.locator(".members-list")).toContainText("Taylor Morgan");
  await openPage(page, "Teams");
  await expect(teamRow).toContainText("1 members");
});

test("members table supports pagination, filtered exports, editing and confirmed removal", async ({
  page,
}) => {
  await page.goto("/account/members/team-members-datatable");
  await page.getByRole("button", { name: "Next members page" }).click();
  await expect(page.locator(".members-pagination")).toContainText("2 / 2");
  await page.getByLabel("Filter member status").selectOption("Invited");
  await expect(page.locator(".c-table tbody tr")).toHaveCount(1);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV", exact: true }).click();
  const csv = await downloadText(await download);
  expect(csv).toContain("liam@example.com");
  expect(csv).not.toContain("olivia@example.com");
  await page
    .getByRole("button", { name: "Edit member Liam Davis", exact: true })
    .click();
  const editor = page.getByRole("dialog", { name: "Member editor" });
  await editor.getByLabel("Email address").fill("olivia@example.com");
  await editor
    .getByRole("button", { name: "Save member", exact: true })
    .click();
  await expect(editor.getByRole("alert")).toContainText("already exists");
  await editor.getByLabel("Email address").fill("liam@example.com");
  await editor.getByLabel("Member role").selectOption("manager");
  await editor.getByLabel("Member status").selectOption("Active");
  await editor
    .getByRole("button", { name: "Save member", exact: true })
    .click();
  await page.getByLabel("Search members").fill("liam@example.com");
  const row = page.getByRole("row").filter({ hasText: "Liam Davis" });
  await expect(row).toContainText("Manager");
  await expect(row.locator(".c-status")).toHaveText("Active");
  await row
    .getByRole("button", { name: "Remove member Liam Davis", exact: true })
    .click();
  const confirm = page.getByRole("dialog", {
    name: "Remove member",
    exact: true,
  });
  await confirm.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(row).toBeVisible();
  await row
    .getByRole("button", { name: "Remove member Liam Davis", exact: true })
    .click();
  await confirm
    .getByRole("button", { name: "Remove member", exact: true })
    .click();
  await page.reload();
  await page.getByLabel("Search members").fill("liam@example.com");
  await expect(
    page.getByText("No members found", { exact: true }),
  ).toBeVisible();
});

test("CSV import rejects invalid records then imports quoted fields into the shared directory", async ({
  page,
}) => {
  await page.goto("/account/members/import-members");
  const upload = page.getByLabel("Upload members CSV");
  const setCsv = (text) =>
    upload.setInputFiles({
      name: "members.csv",
      mimeType: "text/csv",
      buffer: Buffer.from(text),
    });
  await setCsv(
    "name,email,role,team\nTest,test@example.com,Owner,Unknown\nDuplicate,james@example.com,Viewer,\nAgain,test@example.com,Viewer,",
  );
  await expect(
    page.getByRole("button", { name: "Import 3 members" }),
  ).toBeDisabled();
  await expect(page.locator(".c-table")).toContainText("Team does not exist");
  await expect(page.locator(".c-table")).toContainText("Email already exists");
  await setCsv('name,email\n"Unclosed,taylor@example.com');
  await expect(page.getByRole("alert")).toContainText("not closed");
  await setCsv(
    '\uFEFFname,email,role,team\r\n"Morgan, Taylor",taylor@example.com,Manager,Store operations\r\n"Alex ""Ace"" Chen",alex@example.com,Viewer,Growth & marketing',
  );
  await expect(
    page.getByRole("button", { name: "Import 2 members", exact: true }),
  ).toBeEnabled();
  await page
    .getByRole("button", { name: "Import 2 members", exact: true })
    .click();
  await expect(
    page.getByText("2 members imported", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "View imported members", exact: true })
    .click();
  await page.getByLabel("Search members").fill("taylor@example.com");
  await expect(page.locator(".c-table tbody")).toContainText("Morgan, Taylor");
  await expect(page.locator(".c-table tbody")).toContainText("Manager");
  await expect(page.locator(".c-table tbody")).toContainText(
    "Store operations",
  );
  await page.reload();
  await page.getByLabel("Search members").fill("alex@example.com");
  await expect(page.locator(".c-table tbody")).toContainText('Alex "Ace" Chen');
});

test("roles share permissions across switch and checkbox layouts and protect the owner", async ({
  page,
}) => {
  await page.goto("/account/members/roles");
  await page.getByRole("button", { name: "Create role", exact: true }).click();
  const editor = page.getByRole("dialog", { name: "Role editor", exact: true });
  await editor.getByLabel("Role name").fill("Catalog editor");
  await editor.getByLabel("Starting permissions").selectOption("No access");
  await editor
    .getByRole("button", { name: "Create role", exact: true })
    .click();
  const roleCard = page
    .locator(".members-role-card")
    .filter({
      has: page.getByRole("heading", { name: "Catalog editor", exact: true }),
    });
  await roleCard
    .getByRole("link", { name: "Manage permissions", exact: true })
    .click();
  await expect(
    page.getByLabel("Select permission role").locator("option:checked"),
  ).toHaveText("Catalog editor");
  await page
    .getByRole("switch", { name: "Create Products", exact: true })
    .check();
  await expect(
    page.getByRole("switch", { name: "View Products", exact: true }),
  ).toBeChecked();
  await page
    .getByRole("button", { name: "Save permissions", exact: true })
    .click();
  await page.getByRole("link", { name: "Checkboxes", exact: true }).click();
  await expect(
    page.getByRole("checkbox", { name: "Create Products", exact: true }),
  ).toBeChecked();
  await page
    .getByRole("checkbox", { name: "View Products", exact: true })
    .uncheck();
  await expect(
    page.getByRole("checkbox", { name: "Create Products", exact: true }),
  ).not.toBeChecked();
  await page
    .getByRole("button", { name: "Reset changes", exact: true })
    .click();
  await expect(
    page.getByRole("checkbox", { name: "Create Products", exact: true }),
  ).toBeChecked();
  await page
    .getByRole("checkbox", { name: "Update Products", exact: true })
    .check();
  await page
    .getByRole("button", { name: "Save permissions", exact: true })
    .click();
  await page.reload();
  await expect(
    page.getByRole("checkbox", { name: "Update Products", exact: true }),
  ).toBeChecked();
  await page.getByLabel("Select permission role").selectOption("owner");
  await expect(
    page.getByRole("checkbox", { name: "Delete Members", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "Save permissions", exact: true }),
  ).toBeDisabled();
  await openPage(page, "Roles");
  await expect(roleCard.locator(".members-role-count")).toContainText("3");
  await page.screenshot({
    path: "test-results/members-roles-desktop.png",
    fullPage: true,
  });
});

test("integrations and notification preferences persist and reset without contacting services", async ({
  page,
}) => {
  await page.goto("/account/integrations");
  await page
    .getByRole("button", { name: "Connect demo GitHub", exact: true })
    .click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Disconnect demo GitHub", exact: true }),
  ).toBeVisible();
  await page.getByLabel("Connected only").check();
  await expect(
    page.getByRole("heading", { name: "Jira", exact: true }),
  ).toHaveCount(0);
  await openPage(page, "Notifications");
  await page
    .getByRole("switch", { name: "Email notifications", exact: true })
    .uncheck();
  await page.getByLabel("Digest frequency").selectOption("Weekly");
  await page
    .getByRole("switch", { name: "Team-wide alerts", exact: true })
    .uncheck();
  await expect(
    page.getByRole("switch", { name: "Order updates", exact: true }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "Save preferences", exact: true })
    .click();
  await page.reload();
  await expect(
    page.getByRole("switch", { name: "Email notifications", exact: true }),
  ).not.toBeChecked();
  await expect(page.getByLabel("Digest frequency")).toHaveValue("Weekly");
  await page
    .getByRole("switch", { name: "Email notifications", exact: true })
    .check();
  await page
    .getByRole("button", { name: "Reset changes", exact: true })
    .click();
  await expect(
    page.getByRole("switch", { name: "Email notifications", exact: true }),
  ).not.toBeChecked();
});

test("all Members & Roles pages fit mobile in dark mode", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/account/members/teams");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  for (const item of memberPages) {
    await page.goto(memberPath(item));
    await expect(page.locator("h1")).toHaveText(item.page);
    await expect(page.locator(".members-page")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      item.page,
    ).toBe(true);
  }
  await page.screenshot({
    path: "test-results/members-notifications-mobile.png",
    fullPage: true,
  });
});
