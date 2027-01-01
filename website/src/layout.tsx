import type {Children} from "@b9g/crank";
import {Inline, site} from "./docs.tsx";

// Shared page chrome for every route. All of it is DOM-free: the server renders
// it to a string, and only the playground mounts anything on the client.

const BASE_CSS = `
  * { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; }
  html, body { margin: 0; }
  body {
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    color: #18181b; background: #fff; line-height: 1.6;
  }
  a { color: #2563eb; }
  code, pre { font-family: ui-monospace, "SF Mono", Menlo, monospace; }

  .site-header {
    display: flex; align-items: baseline; gap: 1rem; flex: none;
    padding: 0.7rem 1.25rem; border-bottom: 1px solid #e4e4e7;
  }
  .brand { font-weight: 700; font-size: 1.05rem; letter-spacing: -0.02em; color: #18181b; text-decoration: none; }
  .brand span { color: #2563eb; }
  .tagline { color: #71717a; font-size: 0.85rem; }
  .tagline b, .site-header .tagline strong { color: #18181b; font-weight: 600; }
  .site-header nav { display: flex; gap: 1rem; margin-left: auto; font-size: 0.85rem; }
  .site-header nav a { text-decoration: none; color: #52525b; }
  .site-header nav a:hover, .site-header nav a[aria-current] { color: #18181b; }
  .site-header nav a[aria-current] { font-weight: 600; }

  /* token colours, straight from the real lexer — shared by the editor and by
     every Sup code sample on the site */
  .t-tag { color: #7c3aed; font-weight: 600; }
  .t-punct { color: #a1a1aa; }
  .t-error { color: #dc2626; text-decoration: underline wavy #dc2626; }

  /* \\rating rendered as a live component */
  .rating { white-space: nowrap; }
  .rating .star {
    all: unset; cursor: pointer; color: #d4d4d8; font-size: 1.05em;
    padding: 0 0.5px; line-height: 1;
  }
  .rating .star.on { color: #f59e0b; }
  .rating .star:hover { transform: scale(1.2); }
  .rating .star:focus-visible { outline: 2px solid #2563eb; border-radius: 2px; }
  .rating-note { margin-left: 0.4em; font-size: 0.78em; color: #71717a; white-space: normal; }

  @media (max-width: 640px) {
    .tagline { display: none; }
  }
`;

const PAGE_CSS = `
  .hero { padding: 4rem 1.25rem 2.5rem; text-align: center; border-bottom: 1px solid #f4f4f5; background: linear-gradient(#fafafa, #fff); }
  .hero h1 { font-size: clamp(2.2rem, 6vw, 3.6rem); letter-spacing: -0.04em; margin: 0; line-height: 1.05; }
  .hero h1 span { color: #2563eb; }
  .prose .hero p { font-size: clamp(1.05rem, 2.4vw, 1.3rem); color: #52525b; max-width: 40rem; margin: 1rem auto 0; }
  .hero-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; justify-content: center; align-items: center; margin-top: 1.75rem; }
  .button {
    display: inline-block; padding: 0.55rem 1.05rem; border-radius: 8px;
    background: #18181b; color: #fff; text-decoration: none; font-weight: 600; font-size: 0.95rem;
  }
  .button:hover { background: #3f3f46; }
  .prose .install {
    padding: 0.55rem 0.9rem; border-radius: 8px; border: 1px solid #e4e4e7;
    background: #fff; font-size: 0.85rem; color: #3f3f46; user-select: all;
  }

  .prose { max-width: 46rem; margin: 0 auto; padding: 2rem 1.25rem 5rem; }
  /* The landing page: the hero spans the page, the sections keep the measure. */
  .prose.home { max-width: none; padding: 0 0 5rem; }
  .prose.home > :not(.hero) { max-width: 46rem; margin-left: auto; margin-right: auto; padding-left: 1.25rem; padding-right: 1.25rem; }
  .prose .button, .prose .button:hover { color: #fff; text-decoration: none; }
  .prose section { margin: 0; }
  /* A page's title is its h1; \\section headings are h2, \\subsection h3. */
  .prose h2 { font-size: 1.5rem; letter-spacing: -0.02em; margin: 2.75rem 0 0.75rem; line-height: 1.25; }
  .prose p { margin: 0.85rem 0; }
  .prose ul, .prose ol { padding-left: 1.3rem; margin: 0.85rem 0; }
  .prose li, .prose li p { margin: 0.25rem 0; }
  .prose blockquote { margin: 1.25rem 0; padding: 0.1rem 1rem; border-left: 3px solid #2563eb; color: #3f3f46; background: #fafafa; }
  .prose code { font-size: 0.86em; background: #f4f4f5; padding: 0.1em 0.35em; border-radius: 4px; }
  .prose pre {
    margin: 1.1rem 0; padding: 0.9rem 1rem; overflow-x: auto;
    background: #fafafa; border: 1px solid #e4e4e7; border-radius: 8px;
    font-size: 13px; line-height: 1.65; tab-size: 2;
  }
  .prose pre code { background: none; padding: 0; font-size: inherit; }
  .prose hr { border: 0; border-top: 1px solid #e4e4e7; margin: 2.5rem 0; }
  .prose h3 { font-size: 1.15rem; margin: 2rem 0 0.5rem; }
  .prose .anchor { color: inherit; text-decoration: none; }
  .prose .anchor:hover::after { content: " #"; color: #a1a1aa; font-weight: 400; }
  .prose [id] { scroll-margin-top: 1rem; }
  .prose table { border-collapse: collapse; width: 100%; margin: 1.1rem 0; font-size: 0.92rem; display: block; overflow-x: auto; }
  .prose th, .prose td { text-align: left; vertical-align: top; padding: 0.45rem 0.7rem; border-bottom: 1px solid #e4e4e7; }
  .prose th { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.06em; color: #71717a; border-bottom-color: #d4d4d8; white-space: nowrap; }
  .prose .callout { margin: 1.25rem 0; padding: 0.1rem 1rem; border-left: 3px solid #2563eb; background: #eff6ff; border-radius: 0 6px 6px 0; }
  .prose .callout.warning { border-left-color: #d97706; background: #fffbeb; }
  .prose aside:not(.callout) { margin: 1rem 0; padding: 0.1rem 1rem; border-left: 3px solid #f59e0b; background: #fffbeb; }

  /* \\example: the source, and directly under it what that source produces */
  .prose .example { margin: 1.25rem 0; border: 1px solid #e4e4e7; border-radius: 8px; overflow: hidden; }
  .prose .example content-area { display: block; }
  .prose .example-source {
    margin: 0; border: 0; border-radius: 0; border-bottom: 1px solid #e4e4e7;
    white-space: pre-wrap; overflow-wrap: break-word; outline: none; caret-color: #2563eb;
  }
  .prose .example.live .example-source { background: #fff; }
  .prose .example.live .example-source:focus { box-shadow: inset 3px 0 0 #2563eb; }
  .prose .example-result { padding: 0.35rem 1rem; background: #fff; position: relative; }
  .prose .example-result::before {
    content: "result"; position: absolute; top: 0.35rem; right: 0.6rem;
    font-size: 0.62rem; text-transform: uppercase; letter-spacing: 0.08em; color: #a1a1aa;
  }
  .prose .example.live .example-result::before { content: "result — edit the source above"; }
  .prose .example-result h1, .prose .example-result h2 { font-size: 1.3rem; margin: 0.6rem 0; letter-spacing: 0; }
  .prose .example-result h3 { font-size: 1.1rem; margin: 0.6rem 0; }
  .prose .example-problem { color: #b91c1c; font-size: 0.82rem; font-family: ui-monospace, "SF Mono", Menlo, monospace; padding: 0.4rem 0; }

  .doc { display: flex; gap: 2.5rem; max-width: 68rem; margin: 0 auto; padding: 0 1.25rem; align-items: flex-start; }
  .doc .prose { flex: 1; min-width: 0; max-width: 46rem; margin: 0; padding-left: 0; padding-right: 0; }
  .doc-title { font-size: 2.1rem !important; letter-spacing: -0.03em; margin: 0.5rem 0 1rem !important; }
  .toc { flex: none; width: 15rem; position: sticky; top: 0; max-height: 100vh; overflow-y: auto; padding: 2.6rem 0 2rem; font-size: 0.85rem; order: 2; }
  .toc-title { font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #a1a1aa; margin-bottom: 0.5rem; }
  .toc ul { list-style: none; margin: 0; padding: 0; }
  .toc ul ul { padding-left: 0.85rem; }
  .toc li { margin: 0.3rem 0; line-height: 1.35; }
  .toc a { color: #52525b; text-decoration: none; }
  .toc a:hover { color: #2563eb; }
  @media (max-width: 900px) {
    .doc { display: block; }
    .toc { position: static; width: auto; max-height: none; padding: 1.25rem 0 0; border-bottom: 1px solid #f4f4f5; padding-bottom: 1rem; }
  }
  .site-footer { border-top: 1px solid #e4e4e7; padding: 1.25rem; text-align: center; font-size: 0.82rem; color: #71717a; }
`;

// The playground fills the viewport, so on that page the body becomes a flex
// column that the panels divide between them.
const APP_CSS = `
  html, body.app { height: 100%; }
  body.app { display: flex; flex-direction: column; height: 100vh; line-height: 1.5; }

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
  .pg-row { display: flex; min-height: 0; border-bottom: 1px solid #e4e4e7; }
  .pg-row > .pg-panel { border-bottom: 0; min-width: 0; }
  .pg-row > .pg-panel + .pg-panel { border-left: 1px solid #e4e4e7; }
  .pg-panel-head {
    display: flex; align-items: baseline; gap: 0.5rem; flex: none;
    padding: 0.4rem 0.9rem; background: #fafafa; border-bottom: 1px solid #f4f4f5;
  }
  .pg-panel-name {
    font-size: 0.72rem; font-weight: 700; text-transform: uppercase;
    letter-spacing: 0.07em; color: #3f3f46;
  }
  .pg-panel-note { font-size: 0.72rem; color: #a1a1aa; }
  .pg-tabs { gap: 0.25rem; padding: 0.3rem 0.6rem; align-items: center; }
  .pg-tabs .pg-panel-note { margin-left: 0.4rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .pg-tab {
    all: unset; cursor: pointer; padding: 0.15rem 0.5rem; border-radius: 5px;
    font-size: 0.72rem; font-weight: 700; text-transform: uppercase;
    letter-spacing: 0.07em; color: #a1a1aa; white-space: nowrap;
  }
  .pg-tab:hover { color: #3f3f46; }
  .pg-tab.on { color: #18181b; background: #e4e4e7; }
  .pg-tab:focus-visible { outline: 2px solid #2563eb; }
  .pg-problem {
    flex: none; padding: 0.4rem 0.9rem; font-size: 0.78rem; color: #b91c1c;
    background: #fef2f2; border-bottom: 1px solid #fecaca;
    font-family: ui-monospace, "SF Mono", Menlo, monospace;
  }
  .pg-readonly { color: #52525b; background: #fafafa; }
  /* code, unlike prose, scrolls sideways rather than wrapping */
  .pg-editor.pg-nowrap { white-space: pre; overflow-wrap: normal; font-size: 12.5px; }
  .pg-render aside { margin: 0.6rem 0; padding: 0.1rem 0.8rem; border-left: 3px solid #f59e0b; background: #fffbeb; }
  .pg-panel-body { flex: 1; overflow: auto; padding: 0.75rem 0.95rem; min-height: 0; }

  /* The editor is a real contenteditable <pre> whose text IS the highlighted
     markup — no invisible textarea, nothing to keep aligned. On the client
     revise wraps it in <content-area>, which must carry the flex chain. */
  .pg-pane, .pg-source content-area { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .pg-pane[hidden] { display: none; }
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
  .pg-render h2 { font-size: 1.1rem; margin: 0.75rem 0 0.4rem; }
  .pg-render h3 { font-size: 1rem; margin: 0.75rem 0 0.4rem; }
  .pg-render ul, .pg-render ol { padding-left: 1.2rem; margin: 0.5rem 0; }
  .pg-render li, .pg-render li p { margin: 0.15rem 0; }
  .pg-render code { font-size: 0.88em; background: #f4f4f5; padding: 0.1em 0.3em; border-radius: 4px; }
  .pg-error-list { margin: 0; padding-left: 1.1rem; color: #b91c1c; font-size: 0.82rem; }
  .pg-empty { color: #a1a1aa; font-size: 0.82rem; }

  @media (max-width: 860px) {
    .pg { flex-direction: column; }
    .pg-row { flex-direction: column; }
    .pg-row > .pg-panel + .pg-panel { border-left: 0; border-top: 1px solid #e4e4e7; }
    .pg-arrow { width: auto; height: 40px; flex-direction: row; border-right: 0; border-bottom: 1px solid #e4e4e7; }
    .pg-arrow-line { height: 1px; width: auto; flex: 1; }
  }
`;

export function Layout({
  title,
  description = site.description,
  path,
  app = false,
  scripts = [],
  children,
}: {
  title: string;
  description?: string;
  path: string;
  // true for the playground: a full-viewport app, not a scrolling page
  app?: boolean;
  scripts?: string[];
  children: Children;
}) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <meta name="description" content={description} />
        {/* innerHTML, not a text child: text is HTML-escaped, and an escaped
            quote or ">" silently invalidates the CSS rule it sits in. */}
        <style innerHTML={BASE_CSS + (app ? APP_CSS : PAGE_CSS)} />
      </head>
      <body class={app ? "app" : undefined}>
        <header class="site-header">
          <a class="brand" href="/">
            <span>{"\\"}</span>sup
          </a>
          {/* The tagline, the navigation and the footer come from site.sup. */}
          <div class="tagline">
            <Inline elements={site.tagline} />
          </div>
          <nav>
            {site.nav.map(({href, label}) => (
              <a href={href} aria-current={href === path ? "page" : undefined}>
                {label}
              </a>
            ))}
          </nav>
        </header>
        {children}
        {!app && (
          <footer class="site-footer">
            <Inline elements={site.footer} />
          </footer>
        )}
        {scripts.map((src) => (
          <script type="module" src={src} />
        ))}
      </body>
    </html>
  );
}
