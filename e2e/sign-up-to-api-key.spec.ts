import { randomUUID } from "node:crypto";

import { expect, test } from "@playwright/test";

import { useFirebaseEmulator, verifyEmail } from "./firebase-emulator";
import { BACKEND_URL } from "./settings";

test("a new user signs up, creates an organisation, and creates and revokes an API key", async ({
  page,
  context,
  request,
}) => {
  await useFirebaseEmulator(context);
  const email = `e2e-${randomUUID()}@example.com`;

  await test.step("sign up", async () => {
    await page.goto("/signup");
    await page.getByLabel("Work email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(randomUUID());
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL(/\/onboarding$/);
  });

  await test.step("verify the email address", async () => {
    await expect(page.getByText("Verify your email")).toBeVisible();
    await verifyEmail(email);
    await page.getByRole("button", { name: "I have verified" }).click();
    await expect(page.getByText("Verify your email")).toBeHidden();
  });

  await test.step("create an organisation", async () => {
    await page.getByLabel("Organisation name").fill("Acme SRE");
    await page.getByRole("button", { name: "Create organisation" }).click();
    await expect(page.getByLabel("Organisation name")).toBeHidden();
  });

  const keyName = "CI pipeline";
  const keyRow = page.getByRole("row", { name: keyName });

  const rawKey = await test.step("create an API key", async () => {
    await page.goto("/api-keys");
    await page.getByRole("button", { name: "Create key" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Name").fill(keyName);
    await dialog.getByRole("button", { name: "Create key" }).click();
    const key = await dialog.getByRole("code").innerText();
    await dialog.getByRole("button", { name: "I have saved it" }).click();
    await expect(keyRow).toContainText("Active");
    return key;
  });

  const callApi = () =>
    request.get(`${BACKEND_URL}/incidents`, { headers: { Authorization: `Bearer ${rawKey}` } });
  expect((await callApi()).status()).toBe(200);

  await test.step("revoke it", async () => {
    await page.getByRole("button", { name: `Revoke ${keyName}` }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Revoke key" }).click();
    await expect(keyRow).toContainText("Revoked");
  });
  expect((await callApi()).status()).toBe(401);
});
