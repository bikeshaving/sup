import {existsSync} from "node:fs";
import {resolve} from "node:path";
import {Router} from "@b9g/router";
import {assets} from "@b9g/assets/middleware";
import {renderer as htmlRenderer} from "@b9g/crank/html";
import {Playground, DEFAULT_DOC} from "./playground.tsx";
// Shovel rewrites this asset import to the hashed URL string of the bundled
// client entry; TypeScript can't model the `with {assetBase}` attribute.
// @ts-expect-error - asset import resolves to a string at build time
import clientURL from "./client.tsx" with {assetBase: "/assets"};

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

const CSS = `
  * { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; }
  body {
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    color: #1a1a1a;
    display: flex;
    flex-direction: column;
    height: 100vh;
  }
  a { color: #2563eb; }
  .site-header {
    display: flex;
    align-items: baseline;
    gap: 1.25rem;
    padding: 0.75rem 1.25rem;
    border-bottom: 1px solid #e5e7eb;
    flex: none;
  }
  .site-header .brand { font-weight: 700; font-size: 1.1rem; letter-spacing: -0.02em; }
  .site-header .brand span { color: #2563eb; }
  .site-header nav { display: flex; gap: 1rem; margin-left: auto; font-size: 0.9rem; }
  .site-header nav a { text-decoration: none; color: #4b5563; }
  .site-header nav a:hover { color: #111; }

  .pg { display: flex; flex: 1; min-height: 0; }
  .pg-pane { display: flex; flex-direction: column; min-width: 0; flex: 1 1 50%; }
  .pg-editor-pane { border-right: 1px solid #e5e7eb; }
  .pg-label {
    font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.08em;
    color: #9ca3af; padding: 0.5rem 0.9rem; border-bottom: 1px solid #f3f4f6; flex: none;
  }
  .pg-editor {
    flex: 1; width: 100%; border: 0; resize: none; padding: 1rem 1.1rem;
    font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, monospace;
    font-size: 13.5px; line-height: 1.6; color: #111; tab-size: 2; outline: none;
  }
  .pg-tabs { display: flex; gap: 0.25rem; padding: 0.4rem 0.6rem; border-bottom: 1px solid #f3f4f6; flex: none; }
  .pg-tab {
    border: 0; background: none; padding: 0.35rem 0.7rem; border-radius: 6px;
    font-size: 0.85rem; color: #6b7280; cursor: pointer;
  }
  .pg-tab:hover { background: #f3f4f6; color: #111; }
  .pg-tab.is-active { background: #eef2ff; color: #2563eb; font-weight: 600; }
  .pg-tab.has-errors { color: #dc2626; }
  .pg-output { flex: 1; overflow: auto; padding: 1rem 1.2rem; min-height: 0; }
  .pg-render :first-child { margin-top: 0; }
  .pg-render h1 { font-size: 1.6rem; }
  .pg-render section { border-left: 2px solid #eef2ff; padding-left: 1rem; margin: 1rem 0; }
  .pg-code {
    margin: 0; white-space: pre-wrap; word-break: break-word;
    font-family: ui-monospace, "SF Mono", Menlo, monospace; font-size: 12.5px;
    line-height: 1.5; color: #374151;
  }
  .pg-error-list { margin: 0; padding-left: 1.1rem; color: #b91c1c; font-size: 0.9rem; }
  .pg-empty { color: #9ca3af; font-size: 0.9rem; }

  @media (max-width: 720px) {
    .pg { flex-direction: column; }
    .pg-editor-pane { border-right: 0; border-bottom: 1px solid #e5e7eb; }
  }
`;

function Page() {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Sup — a markup language that projects into everything</title>
        <style>{CSS}</style>
      </head>
      <body>
        <header class="site-header">
          <div class="brand">
            <span>\\</span>sup
          </div>
          <nav>
            <a href="/play/">Playground</a>
            <a href="/spec/">Spec</a>
            <a href="https://github.com/bikeshaving/sup">GitHub</a>
          </nav>
        </header>
        <div id="playground" data-initial={DEFAULT_DOC}>
          <Playground initial={DEFAULT_DOC} />
        </div>
        <script type="module" src={clientURL} />
      </body>
    </html>
  );
}

const router = new Router();
router.use(assets());

// The site opens on the playground; the spec lives at /spec/.
router.route("/").get(
  () => new Response(null, {status: 302, headers: {Location: "/play/"}}),
);

router.route("/play/").get(() => {
  const body = "<!DOCTYPE html>" + htmlRenderer.render(<Page />);
  return new Response(body, {
    headers: {"Content-Type": "text/html; charset=utf-8"},
  });
});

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
