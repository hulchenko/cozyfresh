import { beforeEach, describe, expect, it } from "vitest";
import { clearHits, countHits, recordHit } from "@/lib/rate-limit";
import { getTestDb, truncateAll } from "../setup/db";
import { anonDb } from "../helpers/db-rows";

const ago = (seconds: number) =>
  new Date(Date.now() - seconds * 1000).toISOString();

async function seedHits(bucket: string, agesInSeconds: number[]) {
  const { error } = await getTestDb()
    .from("rate_limit_hits")
    .insert(agesInSeconds.map((age) => ({ bucket, created_at: ago(age) })));
  if (error) throw new Error(error.message);
}

beforeEach(truncateAll);

describe("AB-07 hit counting", () => {
  it("counts only hits inside the window", async () => {
    await seedHits("b", [10, 899, 901, 5000]);
    expect(await countHits("b", 900)).toBe(2);
  });

  it("the edge: just inside counts, just outside does not", async () => {
    await seedHits("b", [3598]);
    expect(await countHits("b", 3600)).toBe(1);
    await truncateAll();
    await seedHits("b", [3602]);
    expect(await countHits("b", 3600)).toBe(0);
  });

  it("buckets do not mix", async () => {
    await recordHit("a");
    await recordHit("a");
    await recordHit("b");
    expect(await countHits("a", 60)).toBe(2);
    expect(await countHits("b", 60)).toBe(1);
    expect(await countHits("c", 60)).toBe(0);
  });

  it("clearing one bucket leaves the others", async () => {
    await recordHit("a");
    await recordHit("b");
    await clearHits("a");
    expect(await countHits("a", 60)).toBe(0);
    expect(await countHits("b", 60)).toBe(1);
  });

  it("recording a hit drops entries older than a day", async () => {
    await seedHits("old", [2 * 24 * 3600]);
    await recordHit("new");
    const { data } = await getTestDb().from("rate_limit_hits").select("bucket");
    expect(data!.map((r) => r.bucket)).toEqual(["new"]);
  });

  it("parallel hits are all counted", async () => {
    await Promise.all(Array.from({ length: 12 }, () => recordHit("p")));
    expect(await countHits("p", 60)).toBe(12);
  });

  it("the public anon key can neither read the log nor call the functions", async () => {
    await recordHit("secret-bucket");
    const anon = anonDb();
    const read = await anon.from("rate_limit_hits").select("*");
    expect(read.data ?? []).toHaveLength(0);
    expect(
      (
        await anon.rpc("rate_limit_count", {
          p_bucket: "secret-bucket",
          p_window_seconds: 60,
        })
      ).error
    ).not.toBeNull();
    expect(
      (await anon.rpc("rate_limit_clear", { p_bucket: "secret-bucket" })).error
    ).not.toBeNull();
    expect(await countHits("secret-bucket", 60)).toBe(1);
  });
});
