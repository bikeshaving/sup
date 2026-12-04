import {Router} from "@b9g/router";
import {assets} from "@b9g/assets/middleware";
import {renderer as htmlRenderer} from "@b9g/crank/html";
import {StaticPlayground, DEFAULT_DOC} from "./playground.tsx";
import {Layout} from "./layout.tsx";
import {PageBody, Toc, pages} from "./docs.tsx";
// Shovel rewrites this asset import to the hashed URL string of the bundled
// client entry; TypeScript can't model the `with {assetBase}` attribute.
// @ts-expect-error - asset import resolves to a string at build time
import clientURL from "./client.tsx" with {assetBase: "/assets"};
// @ts-expect-error - asset import resolves to a string at build time
import docsClientURL from "./docs-client.tsx" with {assetBase: "/assets"};
// The specification is built ONCE, at build time (see the "spec" script), and
// bundled as a static asset. Serving it must not depend on a bikeshed binary
// existing at request time — that works on a laptop and fails on every deploy.
import specURL from "../../docs/spec.html" with {assetBase: "/assets"};


function html(page: unknown): Response {
  const body = "<!DOCTYPE html>" + htmlRenderer.render(page as any);
  return new Response(body, {
    headers: {"Content-Type": "text/html; charset=utf-8"},
  });
}

// The landing page: a hero, then a Sup document rendered as Crank components.
function Home() {
  const page = pages.home;
  return (
    <Layout
      title={page.title}
      description={page.description}
      path="/"
      scripts={[docsClientURL]}
    >
      <section class="hero">
        <h1>
          One source.
          <br />
          <span>Every representation.</span>
        </h1>
        <p>
          Sup is an extensible markup language. A document is parsed once and
          becomes HTML, a structured tree, metadata, and diagnostics at the
          same time.
        </p>
        <div class="hero-actions">
          <a class="button" href="/play/">
            Open the playground
          </a>
          <code class="install">npm install @b9g/sup</code>
        </div>
      </section>
      <main class="prose" id="doc" data-page="home">
        <PageBody slug="home" />
      </main>
      <Footer />
    </Layout>
  );
}

// A documentation page. Everything on it — the <title>, the heading, the
// outline in the sidebar, and the body — comes from one parse of one .sup file.
function Doc({slug}: {slug: string}) {
  const page = pages[slug];
  return (
    <Layout
      title={`${page.title} — Sup`}
      description={page.description}
      path={page.path}
      scripts={[docsClientURL]}
    >
      <div class="doc">
        <nav class="toc" aria-label="On this page">
          <div class="toc-title">On this page</div>
          <Toc entries={page.toc} />
        </nav>
        <main class="prose">
          <h1 class="doc-title">{page.title}</h1>
          <div id="doc" data-page={slug}>
            <PageBody slug={slug} />
          </div>
        </main>
      </div>
      <Footer />
    </Layout>
  );
}

function Footer() {
  return (
    <footer class="site-footer">
      This site is written in Sup. <a href="/spec/">Specification</a>
      {" · "}
      <a href="https://github.com/bikeshaving/sup">GitHub</a>
    </footer>
  );
}

function Play() {
  return (
    <Layout
      title="Sup playground — one parse, every output"
      path="/play/"
      app
      scripts={[clientURL]}
    >
      <div id="playground" data-initial={DEFAULT_DOC}>
        <StaticPlayground initial={DEFAULT_DOC} />
      </div>
    </Layout>
  );
}

const router = new Router();
router.use(assets());

router.route("/").get(() => html(<Home />));
for (const slug of ["guide", "rule-system"]) {
  router.route(`/${slug}/`).get(() => html(<Doc slug={slug} />));
  router.route(`/${slug}`).get(
    () => new Response(null, {status: 301, headers: {Location: `/${slug}/`}}),
  );
}
router.route("/play/").get(() => html(<Play />));
router.route("/play").get(
  () => new Response(null, {status: 301, headers: {Location: "/play/"}}),
);
router.route("/spec").get(
  () => new Response(null, {status: 301, headers: {Location: "/spec/"}}),
);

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
