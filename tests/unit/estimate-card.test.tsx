// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  EstimateBar,
  EstimateCard,
} from "@/components/booking-form/EstimateCard";
import { estimate } from "@/lib/estimate";
import { BIG, makeDetails } from "../helpers/fixtures";

const bigDetails = makeDetails(BIG);
const plainDetails = makeDetails();
const big = { estimate: estimate(bigDetails), details: bigDetails };
const plain = { estimate: estimate(plainDetails), details: plainDetails };

const surfaces = {
  "the desktop card": (p: typeof big) =>
    renderToStaticMarkup(<EstimateCard {...p} />),
  "the phone sheet": (p: typeof big) => {
    const view = render(
      <EstimateBar {...p}>
        <button type="button">Continue</button>
      </EstimateBar>
    );
    fireEvent.click(screen.getByRole("button", { name: /your estimate/i }));
    const html = document.body.innerHTML;
    view.unmount();
    return html;
  },
};

/** The text a customer sees by default: the folded-away explanation and the time figures are set aside. */
const visible = (html: string) =>
  html
    .replace(/<details[\s\S]*?<\/details>/g, "")
    .replace(/about [^<]*/gi, "")
    .replace(/for \d+h[^<]*/g, "")
    .replace(/<[^>]*>/g, " ");

describe.each(Object.entries(surfaces))("%s", (_name, show) => {
  const html = show(big);

  it("leads with the estimate, before GST, and one time figure", () => {
    expect(html).toContain("$1,630.00");
    expect(html).toContain("+ GST");
    expect(html).toContain("About 9 h");
    expect(html).toContain("with 2 cleaners");
    expect(html).not.toContain("$1427.50");
  });

  it("shows what gets cleaned and what you pay", () => {
    expect(html).toMatch(/What we(&#x27;|')ll clean/);
    expect(html).toContain("What you pay");
    for (const text of [
      "1 bedroom",
      "3 bathrooms",
      "Laundry room",
      "Blinds · 6 windows",
      "6 bedsheet changes",
    ]) {
      expect(html, text).toContain(text);
    }
  });

  it("prices each group in dollars", () => {
    for (const text of [
      "Cleaning",
      "$810.00",
      "Upholstery",
      "$750.00",
      "Pet hair",
      "$20.00",
      "Travel fee",
      "Airdrie",
      "$50.00",
    ]) {
      expect(html, text).toContain(text);
    }
    expect(html).toContain("1 × 1-seater");
    expect(html).toContain("4 × chairs");
    expect(html).not.toContain("1-Seater");
  });

  it("keeps per-item minutes out of sight", () => {
    expect(visible(html)).not.toMatch(/\b\d+ ?min\b/);
  });

  it("keeps the working one tap away", () => {
    expect(html).toContain("How is the time worked out?");
    expect(html).toContain("18 h");
    expect(html).toContain("9 h");
    expect(html).toContain("$810.00");
  });

  it("does not show GST lines or a total unless asked", () => {
    expect(html).not.toContain("GST (5%)");
    expect(html).not.toMatch(/>Total</);
  });

  it("still promises no deposit and carries the fine print", () => {
    expect(html).toMatch(/No deposit/);
    expect(html).toMatch(/Final price depends on the actual time/);
  });
});

describe("a plain clean", () => {
  it.each(Object.entries(surfaces))(
    "%s shows one price line and no empty groups",
    (_name, show) => {
      const html = show(plain);
      expect(html).toContain("$180.00");
      expect(html).toContain("(minimum)");
      expect(html).not.toContain("Upholstery");
      expect(html).not.toContain("Pet hair");
      expect(html).not.toContain("Travel fee");
    }
  );
});
