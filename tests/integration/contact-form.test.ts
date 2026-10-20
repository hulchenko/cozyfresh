import { beforeEach, describe, expect, it } from "vitest";
import { render } from "@react-email/components";
import { sendContactMessage, type ContactFormState } from "@/actions/contact";
import { getTestDb, truncateAll } from "../setup/db";
import {
  emailsTo,
  failFor,
  resetEmails,
  sentEmails,
  throwFor,
} from "../setup/fake-resend";

const ADMIN = process.env.ADMIN_EMAIL!;
const IDLE: ContactFormState = { status: "idle" };

const valid = {
  name: "Anna Smith",
  email: "anna@example.com",
  phone: "",
  message: "Do you clean condos downtown?",
};

const form = (fields: Record<string, unknown> = {}) => {
  const data = new FormData();
  for (const [key, value] of Object.entries({ ...valid, ...fields })) {
    if (value !== undefined) data.set(key, value as string | Blob);
  }
  return data;
};
const send = (fields: Record<string, unknown> = {}) =>
  sendContactMessage(IDLE, form(fields));
const hits = async () =>
  (await getTestDb().from("rate_limit_hits").select("bucket")).data!;

beforeEach(async () => {
  await truncateAll();
  resetEmails();
});

describe("CT-01 a valid message", () => {
  it("emails the business with a reply-to, and confirms to the sender", async () => {
    expect(await send()).toEqual({ status: "success" });

    const [notice] = emailsTo(ADMIN);
    expect(notice.subject).toBe("New message from Anna Smith");
    expect(notice.replyTo).toBe("anna@example.com");
    const [confirmation] = emailsTo("anna@example.com");
    expect(confirmation.subject).toMatch(/received your message/i);
    expect(sentEmails).toHaveLength(2);
    expect(String(notice.from)).toContain("test.local");
  });

  it("accepts a phone number and normalises the email", async () => {
    expect(
      await send({ phone: "(403) 555-0123", email: " Anna@Example.COM " })
    ).toEqual({ status: "success" });
    expect(emailsTo("anna@example.com")).toHaveLength(1);
  });
});

describe("CT-02 invalid input", () => {
  it.each([
    ["name", { name: "A" }],
    ["email", { email: "nope" }],
    ["phone", { phone: "12345" }],
    ["message", { message: "short" }],
  ])(
    "a bad %s is reported on that field, with the values kept and nothing sent",
    async (field, fields) => {
      const state = await send(fields);
      expect(state.status).toBe("error");
      expect(state.errors?.[field as "name"]).toBeTruthy();
      expect(state.values).toMatchObject({ ...valid, ...fields });
      expect(sentEmails).toHaveLength(0);
      expect(await hits()).toHaveLength(0);
    }
  );

  it("CT-10 missing and non-text fields count as empty", async () => {
    const state = await send({
      name: new File(["x"], "x.txt"),
      email: undefined,
      message: new Blob(["hello hello hello"]),
    });
    expect(state.status).toBe("error");
    expect(Object.keys(state.errors ?? {}).sort()).toEqual([
      "email",
      "message",
      "name",
    ]);
    expect(sentEmails).toHaveLength(0);
  });

  it("CT-11 the message limit is 2000 characters", async () => {
    expect((await send({ message: "m".repeat(2000) })).status).toBe("success");
    resetEmails();
    const over = await send({
      message: "m".repeat(2001),
      email: "other@example.com",
    });
    expect(over.status).toBe("error");
    expect(over.errors?.message).toBeTruthy();
    expect(sentEmails).toHaveLength(0);
  });
});

describe("CT-03 / CT-04 / CT-05 when an email fails", () => {
  it("the business is told, the sender's confirmation fails: still a success", async () => {
    failFor("anna@example.com");
    expect(await send()).toEqual({ status: "success" });
    expect(emailsTo(ADMIN)).toHaveLength(1);
  });

  it("the sender's confirmation throws: still a success", async () => {
    throwFor("anna@example.com");
    expect(await send()).toEqual({ status: "success" });
    expect(emailsTo(ADMIN)).toHaveLength(1);
  });

  it("the business email fails: an error, and nothing goes to the sender", async () => {
    failFor(ADMIN);
    const state = await send();
    expect(state.status).toBe("error");
    expect(state.values).toMatchObject(valid);
    expect(sentEmails).toHaveLength(0);
  });

  it("the business email throws: an error, and nothing goes to the sender", async () => {
    throwFor(ADMIN);
    expect((await send()).status).toBe("error");
    expect(sentEmails).toHaveLength(0);
  });

  it("both fail: an error with the values kept", async () => {
    failFor(ADMIN);
    failFor("anna@example.com");
    const state = await send();
    expect(state.status).toBe("error");
    expect(state.values).toMatchObject(valid);
  });
});

describe("CT-06 honeypot", () => {
  it("looks like success but sends and records nothing", async () => {
    expect(await send({ website: "http://spam.example" })).toEqual({
      status: "success",
    });
    expect(sentEmails).toHaveLength(0);
    expect(await hits()).toHaveLength(0);
  });

  it("an empty or blank honeypot is a normal message", async () => {
    expect((await send({ website: "" })).status).toBe("success");
    resetEmails();
    expect(
      (await send({ website: "  ", email: "other@example.com" })).status
    ).toBe("success");
  });
});

describe("CT-07 three messages per email per hour", () => {
  it("the fourth is refused with no emails", async () => {
    for (let i = 0; i < 3; i++) expect((await send()).status).toBe("success");
    resetEmails();

    const fourth = await send();
    expect(fourth.status).toBe("error");
    expect(fourth.formError).toMatch(/too many messages/i);
    expect(fourth.values).toMatchObject(valid);
    expect(sentEmails).toHaveLength(0);
  });

  it("counts the same address however it is written", async () => {
    await send({ email: "anna@example.com" });
    await send({ email: "ANNA@example.com" });
    await send({ email: " Anna@Example.com " });
    expect((await send({ email: "anna@example.com" })).status).toBe("error");
  });

  it("other senders are not affected", async () => {
    for (let i = 0; i < 3; i++) await send();
    expect((await send({ email: "bob@example.com" })).status).toBe("success");
  });

  it("sends are allowed again once the hour has passed", async () => {
    for (let i = 0; i < 3; i++) await send();
    const old = new Date(Date.now() - 3601 * 1000).toISOString();
    await getTestDb()
      .from("rate_limit_hits")
      .update({ created_at: old })
      .like("bucket", "contact:%");
    expect((await send()).status).toBe("success");
  });

  it("a failed send still counts, so retrying cannot be used to flood", async () => {
    failFor(ADMIN);
    for (let i = 0; i < 3; i++) await send();
    resetEmails();
    expect((await send()).formError).toMatch(/too many messages/i);
  });

  it("parallel sends cannot get past the limit by a wide margin", async () => {
    await Promise.all(Array.from({ length: 8 }, () => send()));
    expect((await hits()).length).toBeLessThanOrEqual(8);
    expect(emailsTo(ADMIN).length).toBeGreaterThanOrEqual(3);
    resetEmails();
    expect((await send()).status).toBe("error");
  });
});

describe("CT-08 / CT-09 hostile input", () => {
  it("line breaks in the name cannot add headers or recipients", async () => {
    await send({ name: "Anna\r\nBcc: evil@example.com" });
    const [notice] = emailsTo(ADMIN);
    expect(notice.subject).not.toMatch(/[\r\n]/);
    expect(JSON.stringify(notice)).not.toContain('"bcc"');
    expect(notice.to).toBe(ADMIN);
  });

  it("line breaks in the email are rejected", async () => {
    const state = await send({
      email: "a@example.com\r\nBcc: evil@example.com",
    });
    expect(state.status).toBe("error");
    expect(state.errors?.email).toBeTruthy();
    expect(sentEmails).toHaveLength(0);
  });

  it("markup in the message is escaped in the business email", async () => {
    const payload = `<script>alert("x")</script><img src=x onerror=alert(1)>`;
    await send({ message: `${payload} and a bit more text`, name: payload });
    const html = await render(emailsTo(ADMIN)[0].react as never);
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img src=x");
  });
});
