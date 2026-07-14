import {Router} from "@b9g/router";
import {assets} from "@b9g/assets/middleware";
import {renderer as htmlRenderer} from "@b9g/crank/html";
import {StaticPlayground, DEFAULT_DOC} from "./playground.tsx";
// Shovel rewrites this asset import to the hashed URL string of the bundled
// client entry; TypeScript can't model the `with {assetBase}` attribute.
// @ts-expect-error - asset import resolves to a string at build time
import clientURL from "./client.tsx" with {assetBase: "/assets"};
// The specification is built ONCE, at build time (see the "spec" script), and
// bundled as a static asset. Serving it must not depend on a bikeshed binary
// existing at request time — that works on a laptop and fails on every deploy.
import specURL from "../../docs/spec.html" with {assetBase: "/assets"};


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

  /* The mount point sits between the flex-column body and .pg, so it has to
     carry the flex chain through — otherwise .pg's flex:1 has no height to
     fill and every panel collapses on top of the next. */
  #playground { flex: 1; min-height: 0; display: flex; flex-direction: column; }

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

  /* The editor is a real contenteditable <pre> whose text IS the highlighted
     markup — no invisible textarea, nothing to keep aligned. On the client
     revise wraps it in <content-area>, which must carry the flex chain. */
  .pg-source content-area { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .pg-editor {
    flex: 1; min-height: 0; overflow: auto; margin: 0;
    padding: 0.9rem 1rem;
    font-family: ui-monospace, "SF Mono", Menlo, monospace;
    font-size: 13px; line-height: 1.65; tab-size: 2;
    white-space: pre-wrap; overflow-wrap: break-word;
    outline: none; color: #18181b; caret-color: #2563eb;
  }
  .pg-editor:focus { outline: none; }
  .pg-editor::selection, .pg-editor *::selection { background: rgba(37, 99, 235, 0.18); }

  /* token colours, straight from the real lexer */
  .pg-editor .t-tag { color: #7c3aed; font-weight: 600; }
  .pg-editor .t-punct { color: #a1a1aa; }
  .pg-editor .t-error { color: #dc2626; text-decoration: underline wavy #dc2626; }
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
          <StaticPlayground initial={DEFAULT_DOC} />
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

// Serve the specification, built from docs/spec.bs at build time.
router.route("/spec/").get(async () => {
  // Read the spec that was bundled into public/ at build time. No binary, no
  // subprocess, no filesystem walk — this works wherever the site is deployed.
  try {
    const parts = (specURL as unknown as string).replace(/^\//, "").split("/");
    let dir: any = await (self as any).directories.open("public");
    for (const segment of parts.slice(0, -1)) {
      dir = await dir.getDirectoryHandle(segment);
    }
    const handle = await dir.getFileHandle(parts[parts.length - 1]);
    const html = await (await handle.getFile()).text();
    return new Response(html, {
      headers: {"Content-Type": "text/html; charset=utf-8"},
    });
  } catch {
    // The spec asset is missing, which means the build did not produce it.
    return new Response(
      `<pre style="padding:2rem;font-family:monospace">The specification was not built.\nRun: npm run spec (requires bikeshed: pipx install bikeshed)</pre>`,
      {status: 500, headers: {"Content-Type": "text/html; charset=utf-8"}},
    );
  }
});

self.addEventListener("fetch", (event) => {
  event.respondWith(router.handle(event.request));
});
