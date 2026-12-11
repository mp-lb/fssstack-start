import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { runFssstackCli } from ".";

describe("fssstack cli", () => {
  it("runs through the executable symlink used by npm", () => {
    const root = mkdtempSync(join(tmpdir(), "fssstack-cli-"));

    try {
      const bin = join(root, "fssstack");
      symlinkSync(
        fileURLToPath(new URL("../dist/index.js", import.meta.url)),
        bin,
      );

      const result = spawnSync(process.execPath, [bin, "--help"], {
        encoding: "utf8",
      });

      expect(result.status).toBe(0);
      expect(result.stdout).toContain("fssstack schema");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("prints the shared JSON Schema", () => {
    const schema = JSON.parse(runFssstackCli(["schema"]));

    expect(schema.$schema).toBe("https://json-schema.org/draft/2020-12/schema");
    expect(schema.properties.extensions.items.enum).toContain("electron");
  });

  it("renders the shared setup prompt from an argument", () => {
    expect(
      runFssstackCli([
        "prompt",
        '{"description":"My app","githubRepository":"example/my-app"}',
      ]),
    ).toContain("githubRepository: example/my-app");
  });

  it("renders the shared setup prompt from stdin", () => {
    expect(
      runFssstackCli(
        ["prompt"],
        '{"description":"My app","githubRepository":"example/my-app"}',
      ),
    ).toContain("To start setup:");
  });

  it("reads setup remotely without creating a documentation checkout", () => {
    const prompt = runFssstackCli(
      ["prompt"],
      '{"description":"My app","githubRepository":"example/my-app"}',
    );

    expect(prompt).toContain(
      "skills read fssstack-setup --store mp-lb/stackforge --folder /",
    );

    expect(prompt).not.toContain("mkdir -p .forum");
    expect(prompt).not.toContain("sync.example.yaml");
  });

  it("lets a project opt out of shadcn/ui", () => {
    const schema = JSON.parse(runFssstackCli(["schema"]));

    expect(schema.properties.shadcnPreset.default).toBe("b1a1M7Tvs");

    expect(
      runFssstackCli(
        ["prompt"],
        '{"description":"My app","githubRepository":"example/my-app","shadcnPreset":null}',
      ),
    ).toContain("shadcnPreset: null");
  });

  it("reports invalid JSON", () => {
    expect(() => runFssstackCli(["prompt"], "{")).toThrow("Invalid JSON");
  });

  it("requires an owner and repository", () => {
    expect(() =>
      runFssstackCli(["prompt"], '{"description":"My app"}'),
    ).toThrow("githubRepository");
  });

  it("prints help and version information", () => {
    expect(runFssstackCli([])).toContain("fssstack prompt [JSON]");
    expect(runFssstackCli(["--version"])).toBe("0.0.1\n");
  });
});
