import { expect, test, type Page } from "@playwright/test";
import { db, outbox, resetWorld } from "./support/helpers";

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

test("E2E-10 mistakes are explained next to each field and the text is kept", async ({
  page,
}) => {
  await page.goto("/#contact");
  await form(page).getByLabel("Full name").fill("A");
  await form(page).getByLabel("Email").fill("nope");
  await form(page).getByLabel("How can we help?").fill("short");
  await send(page);
  await expect(
    page.getByText("Name must be at least 2 characters")
  ).toBeVisible();
  await expect(page.getByText("Invalid email address")).toBeVisible();
  await expect(
    page.getByText("Message must be at least 10 characters")
  ).toBeVisible();
  await expect(form(page).getByLabel("How can we help?")).toHaveValue("short");
  expect(await outbox.all()).toHaveLength(0);
});

test("E2E-10 the hidden spam field is invisible to people and the keyboard", async ({
  page,
}) => {
  await page.goto("/#contact");
  const field = page.locator("#website");
  await expect(field).toHaveAttribute("tabindex", "-1");
  expect(
    await field.evaluate((el) => el.closest("[aria-hidden='true']") !== null)
  ).toBe(true);
  const box = await field.boundingBox();
  expect(box === null || box.x < -1000).toBe(true);
});

test("E2E-10 a bot that fills the hidden field sees success but nothing is sent", async ({
  page,
}) => {
  await fillContact(page);
  await page.locator("#website").evaluate((el: HTMLInputElement) => {
    el.value = "http://spam.example";
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await send(page);
  await expect(page.getByText("Thanks! Your message was sent.")).toBeVisible();
  expect(await outbox.all()).toHaveLength(0);
});

test("E2E-10 the fourth message within an hour is turned away politely", async ({
  page,
}) => {
  for (let i = 0; i < 3; i++) {
    await fillContact(
      page,
      "spammy@example.com",
      `Message number ${i} about cleaning`
    );
    await send(page);
    // The success banner from the previous round is still on screen, so wait for the server.
    await expect
      .poll(
        async () =>
          (await db().from("rate_limit_hits").select("id")).data?.length
      )
      .toBe(i + 1);
    await expect(form(page).getByLabel("Full name")).toHaveValue("");
  }
  await outbox.clear();
  await fillContact(
    page,
    "spammy@example.com",
    "Message number 4 about cleaning"
  );
  await send(page);
  await expect(page.getByText(/too many messages/i)).toBeVisible();
  expect(await outbox.all()).toHaveLength(0);
  await fillContact(page, "someone.else@example.com");
  await send(page);
  await expect(page.getByText("Thanks! Your message was sent.")).toBeVisible();
});

test("E2E-10 if the business email cannot be sent, the visitor is told and keeps their text", async ({
  page,
}) => {
  await outbox.failFor(process.env.ADMIN_EMAIL!);
  await fillContact(page);
  await send(page);
  await expect(page.getByText(/something went wrong/i)).toBeVisible();
  await expect(form(page).getByLabel("How can we help?")).toHaveValue(
    "Do you clean condos downtown?"
  );
  expect(await outbox.all()).toHaveLength(0);
});

test("E2E-10 if only the confirmation fails the visitor still sees success", async ({
  page,
}) => {
  await outbox.failFor("anna@example.com");
  await fillContact(page);
  await send(page);
  await expect(page.getByText("Thanks! Your message was sent.")).toBeVisible();
  expect(await outbox.to(process.env.ADMIN_EMAIL!)).toHaveLength(1);
  expect((await db().from("rate_limit_hits").select("id")).data).toHaveLength(
    1
  );
});
