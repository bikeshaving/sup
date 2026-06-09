import {existsSync} from "node:fs";
import {resolve} from "node:path";
import {Router} from "@b9g/router";
import {assets} from "@b9g/assets/middleware";

// Bun, process, and import.meta.dirname are provided by the runtime; they aren't
// in the editor's lib set, so reach them loosely.
const Bun = (globalThis as any).Bun;
const process = (globalThis as any).process;
const dirname =
  (import.meta as any).dirname ?? new URL(".", import.meta.url).pathname;

// The server may run from source (website/src) or a bundle (website/dist/server),
// so locate the repo-root docs/ by walking up until docs/spec.bs is found.
function findDocsDir(start: string): string {
  let dir = resolve(start);
  for (let i = 0; i < 10; i++) {
    if (existsSync(resolve(dir, "docs/spec.bs"))) return resolve(dir, "docs");
    const parent = resolve(dir, "..");
    if (parent === dir) break;
    dir = parent;
  }
  return resolve(start, "docs");
}

// The bun worker doesn't inherit the interactive PATH, so pipx/homebrew bin dirs
// (where bikeshed lives) must be searched explicitly.
const HOME = process?.env?.HOME ?? "";
const BIKESHED_PATH = [
  `${HOME}/.local/bin`,
  "/opt/homebrew/bin",
  "/usr/local/bin",
  process?.env?.PATH ?? "",
].join(":");

const router = new Router();
router.use(assets());

// The site root redirects to the specification for now. A landing page and the
// playground come later (M6).
router.route("/").get(
  () => new Response(null, {status: 302, headers: {Location: "/spec/"}}),
);

// Build and serve the Bikeshed specification on each request, mirroring
// crank.js.org/spec. The source is docs/spec.bs at the repo root.
router.route("/spec/").get(async () => {
  const docsDir = findDocsDir(dirname);
  const specBs = resolve(docsDir, "spec.bs");
  const outFile = resolve(docsDir, "spec.html");
  try {
    const bikeshed = Bun.which("bikeshed", {PATH: BIKESHED_PATH});
    if (!bikeshed) {
      throw Object.assign(new Error("bikeshed not found"), {code: "ENOENT"});
    }
    const proc = Bun.spawn(
      [bikeshed, "spec", "--die-on=nothing", specBs, outFile],
      {stdout: "pipe", stderr: "pipe"},
    );
    const exitCode = await proc.exited;
    if (exitCode !== 0) {
      const stderr = await new Response(proc.stderr).text();
      throw new Error(stderr || `bikeshed exited with code ${exitCode}`);
    }
    const html = await Bun.file(outFile).text();
    return new Response(html, {
      headers: {"Content-Type": "text/html; charset=utf-8"},
    });
  } catch (error: any) {
    const message =
      error?.code === "ENOENT"
        ? "bikeshed is not installed. Run: pipx install bikeshed && bikeshed update"
        : (error?.message ?? "Unknown error building spec");
    return new Response(
      `<pre style="padding:2rem;font-family:monospace">${message}</pre>`,
      {status: 500, headers: {"Content-Type": "text/html"}},
    );
  }
});

self.addEventListener("fetch", (event) => {
  event.respondWith(router.handle(event.request));
});
