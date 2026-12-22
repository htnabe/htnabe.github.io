import { execFileSync } from "node:child_process";
import { expect, test } from "vitest";

test("Tailwind generates the Amazon card's responsive layout from Hugo build stats", () => {
  const css = execFileSync("tailwindcss", ["--input", "-"], {
    encoding: "utf8",
    input: '@import "tailwindcss" source(none);\n@source "./hugo_stats.json";',
    stdio: ["pipe", "pipe", "pipe"],
  });

  expect(css).toContain(".sm\\:grid-cols-\\[1fr_3fr\\]");
  expect(css).toContain("grid-template-columns: 1fr 3fr");
});
