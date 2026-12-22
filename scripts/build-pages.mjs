import { execFileSync } from "node:child_process";
import { cpSync, existsSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const output = new URL("out/", root);
const docs = new URL("docs/", root);
const marker = new URL(".nojekyll", docs);

if (existsSync(docs) && !existsSync(marker)) {
  throw new Error("docs/ already exists and is not a generated GitHub Pages export.");
}

// A Pages refresh must use the current Are.na snapshot, even after a local build.
rmSync(new URL(".next/cache/fetch-cache/", root), { recursive: true, force: true });

execFileSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], {
  cwd: fileURLToPath(root),
  env: { ...process.env, PAGES_BASE_PATH: process.env.PAGES_BASE_PATH ?? "/Eric-Scott" },
  stdio: "inherit",
});

if (!existsSync(new URL("index.html", output))) {
  throw new Error("The static build did not produce out/index.html.");
}

rmSync(docs, { recursive: true, force: true });
cpSync(output, docs, { recursive: true });
writeFileSync(marker, "");
