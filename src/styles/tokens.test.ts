import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

// Guards the fixed design contract (DOCTOR_TRACKER_FRONTEND_CONTRACT.md §2) in component code:
// colours, sizes and spacing must come from the tokens in globals.css, never be typed inline.

const SRC = join(process.cwd(), "src");
const ALLOWED_SPACING_STEPS = new Set([
  "0",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "8",
  "10",
  "12",
  "16",
  "20",
]);
// Table cell vertical padding (14px) is the one documented exception (amendment A3).
const SPACING_EXCEPTIONS = new Set(["py-3.5"]);

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

const files = sourceFiles(SRC).map((path) => ({
  path: path.slice(SRC.length + 1),
  text: readFileSync(path, "utf8"),
}));

describe("design token conformance", () => {
  test("finds the component sources", () => {
    expect(files.length).toBeGreaterThan(5);
  });

  test("no raw colour values outside globals.css", () => {
    const offenders = files.filter((f) => /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/.test(f.text));
    expect(offenders.map((f) => f.path)).toEqual([]);
  });

  test("no arbitrary pixel values in class names", () => {
    const offenders = files.flatMap((f) =>
      [...f.text.matchAll(/[\w:-]+-\[\d+(\.\d+)?px\]/g)].map((m) => `${f.path}: ${m[0]}`),
    );
    expect(offenders).toEqual([]);
  });

  test("padding, margin and gap use only the contract spacing steps", () => {
    const pattern =
      /(?<![\w-])-?(?:p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y)-(\d+(?:\.\d+)?)(?![\w.])/g;
    const offenders = files.flatMap((f) =>
      [...f.text.matchAll(pattern)]
        .filter(
          (m) =>
            !ALLOWED_SPACING_STEPS.has(m[1]!) && !SPACING_EXCEPTIONS.has(m[0].replace(/^-/, "")),
        )
        .map((m) => `${f.path}: ${m[0]}`),
    );
    expect(offenders).toEqual([]);
  });
});
