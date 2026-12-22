import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";

test("the Hugo build styles the bilingual career timeline, Amazon cards and article content", () => {
  const destination = mkdtempSync(join(tmpdir(), "t-pot-theme-"));
  const readOutput = (path) => readFileSync(join(destination, path), "utf8");

  try {
    execFileSync("hugo", ["--destination", destination], { encoding: "utf8" });

    for (const prefix of ["", "en/"]) {
      const author = readOutput(`${prefix}author/index.html`);
      expect(author).toContain('class="timeline-year inline-block rounded-full bg-accent');
      expect(JSON.parse(readOutput(`${prefix}algolia.json`)).length).toBeGreaterThan(0);
    }

    const article = readOutput("posts/daily/desk-env-2026/index.html");
    expect(article).toContain(
      'src="https://m.media-amazon.com/images/I/71z3PIRMxLL._AC_SL1500_.jpg"'
    );
    expect(article).toContain('rel="nofollow sponsored noopener noreferrer"');

    const styles = [...article.matchAll(/href="\/(css\/[^"]+\.css)"/g)]
      .map(([, path]) => readOutput(path))
      .join("\n");
    expect(styles).toMatch(/\.bg-accent\s*\{\s*background-color:\s*var\(--site-accent\)/);
    expect(styles).toContain(".sm\\:grid-cols-\\[1fr_3fr\\]");
    expect(styles).toMatch(/\.career-card\s*\{\s*background:\s*var\(--site-surface\)/);
    expect(styles).toMatch(
      /table:not\(pre table,\s*\.highlight table\)\s*\{[^}]*overflow-wrap:\s*normal/
    );

    const mathArticle = readOutput("posts/math/eb-t-beam-method/index.html");
    expect(mathArticle).toContain('id="MathJax-script"');
    expect(styles).toMatch(
      /:has\(#MathJax-script\)\s+\.card-wrapper\s*>\s*div\s*>\s*img\s*\{\s*object-fit:\s*contain/
    );
    expect(styles).toMatch(
      /\[data-theme=["']?dark["']?\]:has\(#MathJax-script\)[^{]*figure img\s*\{\s*background-color:\s*(?:white|#fff)/
    );
  } finally {
    rmSync(destination, { recursive: true, force: true });
  }
}, 60_000);
