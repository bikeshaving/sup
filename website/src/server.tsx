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
    color: #18181b; background: #fff;
    display: flex; flex-direction: column; height: 100vh;
  }
  a { color: #2563eb; }

  .site-header {
    display: flex; align-items: baseline; gap: 1rem;
    padding: 0.7rem 1.25rem; border-bottom: 1px solid #e4e4e7; flex: none;
  }
  .brand { font-weight: 700; font-size: 1.05rem; letter-spacing: -0.02em; }
  .brand span { color: #2563eb; }
  .tagline { color: #71717a; font-size: 0.85rem; }
  .tagline b { color: #18181b; font-weight: 600; }
  .site-header nav { display: flex; gap: 1rem; margin-left: auto; font-size: 0.85rem; }
  .site-header nav a { text-decoration: none; color: #52525b; }
  .site-header nav a:hover { color: #18181b; }

  /* one source | one parse | many outputs — all visible at once */
  .pg { display: flex; flex: 1; min-height: 0; }
  .pg-source { display: flex; flex-direction: column; flex: 1 1 38%; min-width: 0; border-right: 1px solid #e4e4e7; }
  .pg-outputs { display: flex; flex-direction: column; flex: 1 1 62%; min-width: 0; }

  .pg-arrow {
    flex: none; width: 78px; display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 0.5rem;
    background: #fafafa; border-right: 1px solid #e4e4e7;
  }
  .pg-arrow-line { flex: 1; width: 1px; background: #e4e4e7; }
  .pg-arrow-label {
    text-align: center; font-size: 0.65rem; text-transform: uppercase;
    letter-spacing: 0.08em; color: #a1a1aa; line-height: 1.5;
  }
  .pg-arrow-time { color: #2563eb; font-weight: 600; letter-spacing: 0; text-transform: none; }

  .pg-panel { display: flex; flex-direction: column; min-height: 0; border-bottom: 1px solid #e4e4e7; }
  .pg-panel:last-child { border-bottom: 0; }
  .pg-panel-head {
    display: flex; align-items: baseline; gap: 0.5rem; flex: none;
    padding: 0.4rem 0.9rem; background: #fafafa; border-bottom: 1px solid #f4f4f5;
  }
  .pg-panel-name {
    font-size: 0.72rem; font-weight: 700; text-transform: uppercase;
    letter-spacing: 0.07em; color: #3f3f46;
  }
  .pg-panel-note { font-size: 0.72rem; color: #a1a1aa; }
  .pg-panel-body { flex: 1; overflow: auto; padding: 0.75rem 0.95rem; min-height: 0; }

  .pg-editor {
    flex: 1; width: 100%; border: 0; resize: none; padding: 0.9rem 1rem;
    font-family: ui-monospace, "SF Mono", Menlo, monospace;
    font-size: 13px; line-height: 1.65; color: #18181b; tab-size: 2; outline: none;
  }
  .pg-code {
    margin: 0; white-space: pre-wrap; word-break: break-word;
    font-family: ui-monospace, "SF Mono", Menlo, monospace;
    font-size: 11.5px; line-height: 1.5; color: #3f3f46;
  }
  .pg-render :first-child { margin-top: 0; }
  .pg-render :last-child { margin-bottom: 0; }
  .pg-render h1 { font-size: 1.35rem; margin: 0 0 0.5rem; }
  .pg-render p { margin: 0.5rem 0; line-height: 1.6; }
  .pg-render section { margin: 0; }
  .pg-render .stars { color: #f59e0b; letter-spacing: 1px; }
  .pg-error-list { margin: 0; padding-left: 1.1rem; color: #b91c1c; font-size: 0.82rem; }
  .pg-empty { color: #a1a1aa; font-size: 0.82rem; }

  @media (max-width: 860px) {
    .pg { flex-direction: column; }
    .pg-arrow { width: auto; height: 40px; flex-direction: row; border-right: 0; border-bottom: 1px solid #e4e4e7; }
    .pg-arrow-line { height: 1px; width: auto; flex: 1; }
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
          <div class="tagline">
            One document, parsed <b>once</b> — everything on the right comes out
            of the <b>same parse</b>, at the same time.
          </div>
          <nav>
            <a href="/play/">Playground</a>
            <a href="https://github.com/bikeshaving/sup/blob/master/docs/guide.md">
              Guide
            </a>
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
