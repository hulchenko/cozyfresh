import { expect, test, type Page } from "@playwright/test";
import { outbox, resetWorld } from "./support/helpers";

test.beforeEach(resetWorld);
test.setTimeout(60_000);

const form = (page: Page) => page.getByRole("form", { name: "Contact form" });

async function fillContact(
  page: Page,
  email = "anna@example.com",
  message = "Do you clean condos downtown?"
) {
  await page.goto("/#contact");
  await form(page).getByLabel("Full name").fill("Anna Smith");
  await form(page).getByLabel("Email").fill(email);
  await form(page).getByLabel("How can we help?").fill(message);
}
const send = (page: Page) =>
  form(page)
    .getByRole("button", { name: /send message/i })
    .click();

test("E2E-10 a message reaches the business and the sender gets a confirmation", async ({
  page,
}) => {
  await fillContact(page);
  await send(page);
  await expect(page.getByText("Thanks! Your message was sent.")).toBeVisible();
  const [notice] = await outbox.to(process.env.ADMIN_EMAIL!);
  expect(notice.subject).toBe("New message from Anna Smith");
  expect(notice.html).toContain("Do you clean condos downtown?");
  expect(await outbox.to("anna@example.com")).toHaveLength(1);
});
