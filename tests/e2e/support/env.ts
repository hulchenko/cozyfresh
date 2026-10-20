import { loadTestEnv } from "../../setup/load-env";

// Imported first, so the safety guard and the helpers see the local test values.
Object.assign(process.env, loadTestEnv());
