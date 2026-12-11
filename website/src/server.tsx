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

// The landing page. All of it, hero included, is home.sup rendered as Crank
// components.
function Home() {
  const page = pages.home;
  return (
    <Layout
      title={page.title}
      description={page.description}
      path="/"
      scripts={[docsClientURL]}
    >
      <main class="prose home" id="doc" data-page="home">
        <PageBody slug="home" />
      </main>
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
    </Layout>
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

function NotFound() {
  return (
    <Layout title="Not found — Sup" path="/404/">
      <main class="prose">
        <h1 class="doc-title">Not found</h1>
        <p>
          There is no page here. Try the <a href="/guide/">guide</a> or the{" "}
          <a href="/play/">playground</a>.
        </p>
      </main>
    </Layout>
  );
}

// Static generation: on a production build the worker renders its own routes
// and writes the responses out as files. One code path serves development and
// produces the build, so the deployed site is the site you were just looking
// at.
const STATIC_ROUTES = ["/", "/guide/", "/rule-system/", "/play/", "/spec/"];

async function generateStaticSite(): Promise<void> {
  if (import.meta.env.MODE !== "production") {
    return;
  }

  const publicDir: any = await (self as any).directories.open("public");
  const write = async (filePath: string, content: string): Promise<void> => {
    const parts = filePath.split("/");
    let dir = publicDir;
    for (const segment of parts.slice(0, -1)) {
      dir = await dir.getDirectoryHandle(segment, {create: true});
    }
    const handle = await dir.getFileHandle(parts[parts.length - 1], {
      create: true,
    });
    const writable = await handle.createWritable();
    await writable.write(content);
    await writable.close();
  };

  for (const route of STATIC_ROUTES) {
    const response = await router.handle(
      new Request(new URL(route, "http://localhost")),
    );
    if (!response.ok) {
      throw new Error(
        `Could not render ${route}: the server answered ${response.status}.`,
      );
    }
    const filePath = route === "/" ? "index.html" : `${route.slice(1)}index.html`;
    await write(filePath, await response.text());
  }

  // GitHub Pages serves 404.html for anything it cannot find.
  await write(
    "404.html",
    "<!DOCTYPE html>" + htmlRenderer.render((<NotFound />) as any),
  );
}

self.addEventListener("fetch", (event) => {
  event.respondWith(router.handle(event.request));
});

self.addEventListener("install", (event: any) => {
  event.waitUntil(generateStaticSite());
});
