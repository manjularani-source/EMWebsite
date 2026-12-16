// Starts every browser test run with an empty content system, away from the real one.
import { mkdirSync, rmSync } from "node:fs";

rmSync(".test-data", { recursive: true, force: true });
mkdirSync(".test-data");
