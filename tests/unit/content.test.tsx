import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import FAQPage from "@/app/faq/page";
import TermsPage from "@/app/terms/page";
import {
  COMPANY_EMAIL,
  COMPANY_PHONE,
  COMPANY_SMS_HREF,
} from "@/lib/constants";

const TOWNS = ["Airdrie", "Chestermere", "Cochrane", "Okotoks", "Strathmore"];

const pages = [
  ["/faq", renderToStaticMarkup(<FAQPage />)],
  ["/terms", renderToStaticMarkup(<TermsPage />)],
] as const;

describe("PG-09 / PG-10 content", () => {
  it.each(pages)("%s names every travel-fee town", (_url, html) => {
    for (const town of TOWNS) expect(html).toContain(town);
  });

  it("the FAQ states the cancellation and rescheduling policy", () => {
    const [, faq] = pages[0];
    expect(faq).toContain("Cancelling with less than 24 hours notice");
    expect(faq).toContain("Rescheduling is free with 24 hours notice or more");
  });

  it("the business phone, text and email links are well formed", () => {
    expect(`tel:${COMPANY_PHONE}`).toMatch(/^tel:\+?\d[\d-]{9,}$/);
    expect(COMPANY_SMS_HREF).toMatch(/^sms:\+?\d{10,}$/);
    expect(`mailto:${COMPANY_EMAIL}`).toMatch(
      /^mailto:[^@\s]+@[^@\s]+\.[a-z]{2,}$/i
    );
  });
});
