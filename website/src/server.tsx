import {renderer} from "@b9g/crank/html";
import {Router} from "@b9g/router";
import {assets} from "@b9g/assets/middleware";
import {marked} from "marked";
import {Page, type NavItem} from "./components";

interface SpecSection {
  id: string;
  title: string;
  html: string;
}

// Minimal YAML-ish front-matter: a leading `---` fenced block of `key: value`
// lines. Enough for our `title:` field without pulling in a dependency.
function parseFrontMatter(source: string): {
  attributes: Record<string, string>;
  body: string;
} {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  if (!match) {
    return {attributes: {}, body: source};
  }
  const attributes: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (kv) {
      attributes[kv[1]] = kv[2].trim();
    }
  }
  return {attributes, body: source.slice(match[0].length)};
}

function idFromFilename(filename: string): string {
  return filename.replace(/\.md$/, "").replace(/^[0-9]+[-_]/, "");
}

function titleFromBody(body: string): string {
  const heading = /^#\s+(.+)$/m.exec(body);
  return heading ? heading[1].trim() : "Untitled";
}

async function collectSpec(): Promise<SpecSection[]> {
  const dir = await self.directories.open("docs");
  const names: string[] = [];
  for await (const [name, handle] of dir.entries()) {
    if (handle.kind === "file" && name.endsWith(".md")) {
      names.push(name);
    }
  }
  names.sort((a, b) => a.localeCompare(b));

  const sections: SpecSection[] = [];
  for (const name of names) {
    const handle = await dir.getFileHandle(name);
    const source = await (await handle.getFile()).text();
    const {attributes, body} = parseFrontMatter(source);
    sections.push({
      id: idFromFilename(name),
      title: attributes.title || titleFromBody(body),
      html: marked.parse(body, {async: false}) as string,
    });
  }
  return sections;
}

const router = new Router();
router.use(assets());

router.route("/").get(async () => {
  const sections = await collectSpec();
  const nav: NavItem[] = sections.map(({id, title}) => ({id, title}));
  const html = await renderer.render(
    <Page title="Sup — Specification" nav={nav}>
      {sections.map((section) => (
        <section class="spec" id={section.id} innerHTML={section.html} />
      ))}
    </Page>,
  );
  return new Response("<!DOCTYPE html>" + html, {
    headers: {"Content-Type": "text/html; charset=utf-8"},
  });
});

self.addEventListener("fetch", (event) => {
  event.respondWith(router.handle(event.request));
});
