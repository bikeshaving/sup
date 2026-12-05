import type {Children, Context} from "@b9g/crank";
import {Interpreter, defineRule} from "@b9g/sup";
import {base} from "@b9g/sup/rules";
import {Sup} from "./crank.tsx";
import type {Components, SupElement, SupNode} from "./crank.tsx";
import {defaults, highlightLines} from "./playground.tsx";
import homeSource from "./home.sup.txt";
import siteSource from "./site.sup.txt";
// Copied from ../docs by the "content" script.
import guideSource from "./generated/guide.sup.txt";
import ruleSystemSource from "./generated/rule-system.sup.txt";

// The site's own content is written in Sup. This module is the vocabulary that
// content is written in: a handful of rules a documentation site needs, layered
// over the base rules, plus the components their elements render through.
//
// DOM-free, like playground.tsx: the server renders pages from it, and
// docs-client.tsx re-renders them in the browser with live examples.

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

const groups = (g: any): any[] => Array.from({length: g.length}, (_, i) => g[i]);

// \begin table
// \th{slot}{when it applies}
// \td{\code|inline|}{a span inside a line}
// \end
//
// A row is one tag with a group per cell. Braces already delimit a cell, so it
// can hold commas and any inline markup, with no separator to avoid. `line` passes
// the row through untouched: without it, each row would be wrapped as a
// paragraph.
const tableRow = (name: string) =>
  defineRule({
    name,
    outputs: {
      html: {
        inline: (g) =>
          `<tr>${groups(g)
            .map((c) => `<${name}>${c.html}</${name}>`)
            .join("")}</tr>`,
        line: (g) => g.body.html,
      },
      elements: {
        inline: (g) => [
          {
            type: "tr",
            children: groups(g).map((c) => ({type: name, children: c.elements})),
          },
        ],
        line: (g) => g.body.elements,
      },
    },
  });

const table = defineRule({
  name: "table",
  outputs: {
    html: {block: (g) => `<table><tbody>${g.body.html}</tbody></table>`},
    elements: {
      block: (g) => [
        {type: "table", children: [{type: "tbody", children: g.body.elements}]},
      ],
    },
  },
});

// \begin csv
// a, \b{b}, c
// \end
//
// A block of data. The rule declares a separator, so the engine hands each
// line over as cells (g[0], g[1], …), and a cell is a group like any other.
const csv = defineRule({
  name: "csv",
  separator: ",",
  outputs: {
    html: {
      line: (g) =>
        g.length === 0
          ? ""
          : `<tr>${groups(g)
              .map((c) => `<td>${c.html}</td>`)
              .join("")}</tr>`,
      block: (g) => `<table class="csv"><tbody>${g.body.html}</tbody></table>`,
    },
    elements: {
      line: (g) =>
        g.length === 0
          ? []
          : [
              {
                type: "tr",
                children: groups(g).map((c) => ({
                  type: "td",
                  children: c.elements,
                })),
              },
            ],
      block: (g) => [
        {type: "table", children: [{type: "tbody", children: g.body.elements}]},
      ],
    },
  },
});

// \note A one-line aside.        \begin warning
//                                Several lines.
//                                \end
//
// A callout is a block tag, so both forms come from the one `block` slot.
const callout = (name: string) =>
  defineRule({
    name,
    outputs: {
      html: {
        block: (g) => `<aside class="callout ${name}">${g.body.html}</aside>`,
      },
      elements: {
        block: (g) => [
          {type: "callout", props: {kind: name}, children: g.body.elements},
        ],
      },
    },
  });

// \example|||
// Some \b{Sup} to show.
// |||
//
// The group is verbatim, so the sample is written exactly as a reader would
// type it. It appears twice — as source and as its rendered result — and both
// come from this one copy, so a sample can never drift from its output. In the
// browser the source is editable.
const example = defineRule({
  name: "example",
  outputs: {
    html: {
      inline: (g) =>
        g.length === 0 ? "" : `<pre><code class="language-sup">${g.body.html}</code></pre>`,
      line: (g) => g.body.html,
    },
    elements: {
      inline: (g) =>
        g.length === 0 ? [] : [{type: "example", props: {source: g.body.text}}],
      line: (g) => g.body.elements,
    },
  },
});

// The site's own furniture — the landing page's hero, the header's tagline
// and navigation, the footer — is written in Sup too. These tags only name a
// part of the page; the components further down decide what each looks like.
const esc = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const part = (
  name: string,
  slot: "inline" | "line" | "block",
  tag: string,
  className?: string,
) => {
  const open = className ? `<${tag} class="${className}">` : `<${tag}>`;
  return defineRule({
    name,
    outputs: {
      html: {[slot]: (g: any) => `${open}${g.body.html}</${tag}>`},
      elements: {
        [slot]: (g: any) => [{type: name, children: g.body.elements}],
      },
    },
  });
};

// \button{/play/}{Open the playground}
const button = defineRule({
  name: "button",
  outputs: {
    html: {
      inline: (g) =>
        g.length < 2
          ? ""
          : `<a class="button" href="${esc(g[0].text)}">${g[1].html}</a>`,
    },
    elements: {
      inline: (g) =>
        g.length < 2
          ? []
          : [{type: "button", props: {url: g[0].text}, children: g[1].elements}],
    },
  },
});

const siteRules = [
  part("hero", "block", "section", "hero"),
  part("headline", "line", "h1"),
  part("accent", "inline", "span"),
  part("actions", "line", "div", "hero-actions"),
  part("install", "inline", "code", "install"),
  button,
  part("tagline", "line", "div", "tagline"),
  part("nav", "block", "nav"),
  part("footer", "block", "footer", "site-footer"),
];

export const docsRules = [
  ...siteRules,
  table,
  tableRow("th"),
  tableRow("td"),
  csv,
  callout("note"),
  callout("warning"),
  example,
  // Page metadata, declared before \begin document.
  {name: "description"},
];

// The docs vocabulary: the base rules, the playground's rules (so pages can use
// \rating), and the rules above.
export const interpreter = new Interpreter([
  ...base,
  {rules: [...defaults.rules, ...docsRules]} as any,
]);

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

function textOf(nodes: SupNode[] | undefined): string {
  return (nodes ?? [])
    .map((node) => (typeof node === "string" ? node : textOf(node.children)))
    .join("");
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function childText(children: Children): string {
  return (Array.isArray(children) ? children : [children])
    .flat(Infinity)
    .filter((child) => typeof child === "string")
    .join("");
}

// What the site's rules make of a sample, for the highlighter: which stray
// characters are really mistakes.
export function diagnose(source: string): any[] | undefined {
  try {
    return (interpreter.interpret(source + "\n") as any).errors;
  } catch {
    return undefined;
  }
}

// A code sample. Sup samples are highlighted by the real tokenizer — the same
// function the editor uses — so the site cannot drift from the parser.
export function SupSource({source}: {source: string}) {
  return highlightLines(source, diagnose(source)).map((parts, index) => [
    index > 0 && "\n",
    parts.map((part) =>
      part.kind ? <span class={part.kind}>{part.text}</span> : part.text,
    ),
  ]);
}

function CodeBlock({
  language,
  children,
}: {
  language?: string;
  children: Children;
}) {
  const text = childText(children).replace(/^\n+|\n+$/g, "");
  return (
    <pre>
      <code class={language ? `language-${language}` : undefined}>
        {language === "sup" ? <SupSource source={text} /> : text}
      </code>
    </pre>
  );
}

function Callout({kind, children}: {kind: string; children: Children}) {
  return <aside class={`callout ${kind}`}>{children}</aside>;
}

// An example can use any rule, including ones whose components throw on
// half-typed input. Contain that to the example it happened in.
function* Boundary(this: Context, {children}: {children: Children}) {
  for ({children} of this) {
    try {
      yield children;
    } catch (error: any) {
      yield <div class="example-problem">{error?.message ?? String(error)}</div>;
    }
  }
}

// Interpret a sample for display. It is half-typed text in the live version, so
// a throwing rule becomes a message rather than a broken page.
export function ExampleResult({source}: {source: string}) {
  let elements: SupNode[] = [];
  let problem: string | null = null;
  try {
    elements = (interpreter.interpret(source + "\n") as any).elements;
  } catch (error: any) {
    problem = error?.message ?? String(error);
  }
  return (
    <div class="example-result">
      {problem ? (
        <div class="example-problem">{problem}</div>
      ) : (
        <Boundary>
          <Sup elements={elements} components={components} />
        </Boundary>
      )}
    </div>
  );
}

// The static example: source above, result below. The browser swaps in an
// editable version (example-live.tsx) with the same markup.
function Example({source}: {source: string}) {
  return (
    <figure class="example">
      <pre class="example-source">
        <SupSource source={source} />
      </pre>
      <ExampleResult source={source} />
    </figure>
  );
}

// Sections carry the page's outline. A page's title is its <h1>, so a
// \section heading renders as <h2> and a \subsection as <h3>, each with an id
// the table of contents links to.
const heading = (Tag: "h2" | "h3") =>
  function Heading({children}: {children: Children}) {
    const id = slugify(headingText(children));
    return (
      <Tag id={id}>
        <a class="anchor" href={`#${id}`}>
          {children}
        </a>
      </Tag>
    );
  };

// A heading's children are already Crank children (strings and elements), so
// read the text back out of them for the id.
function headingText(children: Children): string {
  const parts: string[] = [];
  const walk = (value: any) => {
    if (typeof value === "string") {
      parts.push(value);
    } else if (Array.isArray(value)) {
      value.forEach(walk);
    } else if (value && value.props) {
      walk(value.props.children);
    }
  };
  walk(children);
  return parts.join("");
}

export const components: Components = {
  ...defaults.components,
  codeblock: CodeBlock,
  callout: Callout,
  example: Example,
  hero: ({children}: {children: Children}) => (
    <section class="hero">{children}</section>
  ),
  headline: "h1",
  accent: ({children}: {children: Children}) => [<br />, <span>{children}</span>],
  actions: ({children}: {children: Children}) => (
    <div class="hero-actions">{children}</div>
  ),
  install: ({children}: {children: Children}) => (
    <code class="install">{children}</code>
  ),
  button: ({url, children}: {url: string; children: Children}) => (
    <a class="button" href={url}>
      {children}
    </a>
  ),
  h1: heading("h2"),
  h2: heading("h3"),
};

// ---------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------

export interface TocEntry {
  text: string;
  id: string;
  children: TocEntry[];
}

// The table of contents is not written anywhere: it is read off the element
// tree, which already nests sections the way the outline does.
function tocOf(nodes: SupNode[]): TocEntry[] {
  const entries: TocEntry[] = [];
  for (const node of nodes) {
    if (typeof node === "string" || node.type !== "section") {
      continue;
    }
    const [head, ...rest] = (node.children ?? []) as SupElement[];
    const text = textOf(head?.children);
    entries.push({text, id: slugify(text), children: tocOf(rest)});
  }
  return entries;
}

export interface Page {
  slug: string;
  path: string;
  title: string;
  description?: string;
  elements: SupNode[];
  toc: TocEntry[];
  errors: Array<{message: string}>;
}

function page(slug: string, path: string, source: string): Page {
  const result = interpreter.interpret(source) as any;
  // Sup never fails on bad input: it renders what it can and reports the rest.
  // For our own content, a diagnostic is a mistake worth hearing about.
  for (const error of result.errors) {
    const at = error.position?.start;
    console.warn(
      `${slug}.sup${at ? `:${at.line}:${at.column}` : ""}: ${error.message}`,
    );
  }
  return {
    slug,
    path,
    title: result.metadata.title ?? slug,
    description: result.metadata.description,
    elements: result.elements,
    toc: tocOf(result.elements),
    errors: result.errors,
  };
}

// Every page on the site that is written in Sup. Each is interpreted once, when
// this module loads; its title, description, outline and body all come out of
// that single parse.
export const pages: Record<string, Page> = {
  home: page("home", "/", homeSource),
  guide: page("guide", "/guide/", guideSource),
  "rule-system": page("rule-system", "/rule-system/", ruleSystemSource),
};

// The parts every page shares, read out of site.sup: the default description
// from its metadata, and the tagline, navigation and footer from its elements.
function siteOf(source: string) {
  const result = interpreter.interpret(source) as any;
  for (const error of result.errors) {
    console.warn(`site.sup: ${error.message}`);
  }
  const find = (type: string): SupNode[] =>
    (result.elements.find((node: any) => node.type === type) as SupElement)
      ?.children ?? [];
  const links: Array<{href: string; label: string}> = [];
  const walk = (nodes: SupNode[]) => {
    for (const node of nodes) {
      if (typeof node === "string") {
        continue;
      }
      if (node.type === "link") {
        links.push({
          href: (node.props as any).url,
          label: textOf(node.children),
        });
      } else {
        walk(node.children ?? []);
      }
    }
  };
  walk(find("nav"));
  return {
    description: result.metadata.description as string,
    tagline: find("tagline"),
    nav: links,
    footer: find("footer"),
  };
}

export const site = siteOf(siteSource);

export function Inline({elements}: {elements: SupNode[]}) {
  // A one-line part (the tagline, the footer) is a single paragraph; show its
  // contents without the <p>.
  const [only] = elements;
  const inner =
    elements.length === 1 && typeof only !== "string" && only.type === "__line__"
      ? (only.children ?? [])
      : elements;
  return <Sup elements={inner} components={components} />;
}

// A page's body. `using` lets the browser substitute live components.
export function PageBody({
  slug,
  using,
}: {
  slug: string;
  using?: Components;
}) {
  return (
    <Sup
      elements={pages[slug].elements}
      components={using ? {...components, ...using} : components}
    />
  );
}

export function Toc({entries}: {entries: TocEntry[]}) {
  if (!entries.length) {
    return null;
  }
  return (
    <ul>
      {entries.map((entry) => (
        <li>
          <a href={`#${entry.id}`}>{entry.text}</a>
          <Toc entries={entry.children} />
        </li>
      ))}
    </ul>
  );
}
