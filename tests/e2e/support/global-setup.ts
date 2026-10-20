import "./env";
import { assertSafeTestEnv } from "../../setup/guard";
import { startFakeResend } from "./fake-resend-server";

export default async function globalSetup() {
  assertSafeTestEnv();
  return startFakeResend();
}
