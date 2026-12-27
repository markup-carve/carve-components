// @vitest-environment node
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

// Stands in for npm: "install" writes the two files the script looks for.
const fakeNpm = `#!/usr/bin/env node
const { mkdirSync, writeFileSync } = require("node:fs");
if (process.argv[2] === "pack") {
  console.log(JSON.stringify([{ filename: "package.tgz" }]));
} else {
  mkdirSync("node_modules/@markup-carve/carve", { recursive: true });
  writeFileSync("node_modules/@markup-carve/carve/package.json", "{}");
  mkdirSync("node_modules/.bin");
  const tsc = "#!/bin/sh\\nexit " + process.env.FAKE_TSC_STATUS + "\\n";
  writeFileSync("node_modules/.bin/tsc", tsc, { mode: 0o755 });
}
`;

// The script and the stand-ins below start POSIX executables.
describe.skipIf(process.platform === "win32")("packed types check", () => {
  let root: string;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "carve-packed-types-test-"));
    mkdirSync(join(root, "bin"));
    mkdirSync(join(root, "tmp"));
    writeFileSync(join(root, "bin", "npm"), fakeNpm);
    chmodSync(join(root, "bin", "npm"), 0o755);
  });

  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it.each([
    ["passes", "0", 0],
    ["fails", "1", 1],
  ])("removes its temporary project when the check %s", (_name, tscStatus, status) => {
    const result = spawnSync(process.execPath, ["scripts/check-packed-types.mjs"], {
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: `${join(root, "bin")}${delimiter}${process.env.PATH}`,
        TMPDIR: join(root, "tmp"),
        FAKE_TSC_STATUS: tscStatus,
      },
    });
    expect(result.status).toBe(status);
    expect(readdirSync(join(root, "tmp"))).toEqual([]);
  });
});
