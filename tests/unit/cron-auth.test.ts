import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";
import { isCronAuthorized } from "@/lib/cron-auth";

const requestWith = (authorization?: string) =>
  ({
    headers: new Headers(authorization ? { authorization } : {}),
  }) as unknown as NextRequest;

describe("isCronAuthorized", () => {
  beforeEach(() => {
    vi.stubEnv("CRON_SECRET", "s3cret");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("accepts the matching bearer token", () => {
    expect(isCronAuthorized(requestWith("Bearer s3cret"))).toBe(true);
  });

  it.each([
    ["a wrong token", "Bearer nope"],
    ["the bare secret without Bearer", "s3cret"],
    ["a lowercase scheme", "bearer s3cret"],
    ["a doubled space after the scheme", "Bearer  s3cret"],
    ["an empty header", ""],
  ])("rejects %s", (_name, header) => {
    expect(isCronAuthorized(requestWith(header))).toBe(false);
  });

  it("rejects a request with no Authorization header", () => {
    expect(isCronAuthorized(requestWith())).toBe(false);
  });

  it("authorises nothing when no secret is configured", () => {
    vi.stubEnv("CRON_SECRET", "");
    expect(isCronAuthorized(requestWith("Bearer "))).toBe(false);
    expect(isCronAuthorized(requestWith("Bearer undefined"))).toBe(false);
  });
});
