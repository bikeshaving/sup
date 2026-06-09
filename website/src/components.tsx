import type {Children} from "@b9g/crank";

const css = `
:root {
  --bg: #fbfbfa;
  --fg: #1a1a1a;
  --muted: #6b7280;
  --accent: #b45309;
  --accent-2: #2563eb;
  --rule: #e5e7eb;
  --code-bg: #f3f0ea;
  --sidebar-w: 17rem;
  --content-max: 48rem;
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  line-height: 1.65;
  color: var(--fg);
  background: var(--bg);
}
a { color: var(--accent-2); text-decoration: none; }
a:hover { text-decoration: underline; }

.layout { display: flex; align-items: flex-start; }

.sidebar {
  position: sticky;
  top: 0;
  width: var(--sidebar-w);
  height: 100vh;
  overflow-y: auto;
  padding: 2rem 1.25rem;
  border-right: 1px solid var(--rule);
  flex: 0 0 auto;
}
.sidebar .brand {
  font-weight: 700;
  font-size: 1.1rem;
  letter-spacing: -0.01em;
  margin-bottom: 0.25rem;
}
.sidebar .brand a { color: var(--fg); }
.sidebar .tagline { color: var(--muted); font-size: 0.82rem; margin-bottom: 1.5rem; }
.sidebar nav ol { list-style: none; margin: 0; padding: 0; counter-reset: sec; }
.sidebar nav > ol > li { counter-increment: sec; margin: 0.1rem 0; }
.sidebar nav > ol > li > a::before {
  content: counter(sec) ". ";
  color: var(--muted);
}
.sidebar nav a {
  display: block;
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  color: var(--fg);
  font-size: 0.9rem;
}
.sidebar nav a:hover { background: var(--code-bg); text-decoration: none; }

.content {
  flex: 1 1 auto;
  min-width: 0;
  padding: 2.5rem clamp(1.25rem, 5vw, 4rem);
}
.content-inner { max-width: var(--content-max); margin: 0 auto; }

section.spec { padding-bottom: 2rem; margin-bottom: 2rem; border-bottom: 1px solid var(--rule); }
section.spec:last-child { border-bottom: none; }
section.spec > h1:first-child {
  font-size: 1.7rem;
  letter-spacing: -0.02em;
  padding-top: 1rem;
  margin-top: 0;
}

h1, h2, h3, h4 { line-height: 1.25; scroll-margin-top: 1rem; }
h2 { font-size: 1.3rem; margin-top: 2rem; }
h3 { font-size: 1.08rem; margin-top: 1.5rem; }

p, ul, ol, table, pre, blockquote { margin: 0.85rem 0; }

code {
  font-family: ui-monospace, "SF Mono", "Cascadia Code", Menlo, monospace;
  font-size: 0.875em;
  background: var(--code-bg);
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
}
pre {
  background: var(--code-bg);
  padding: 0.9rem 1.1rem;
  border-radius: 8px;
  overflow-x: auto;
  border: 1px solid var(--rule);
}
pre code { background: none; padding: 0; font-size: 0.84rem; line-height: 1.5; }

blockquote {
  margin-inline: 0;
  padding: 0.2rem 1rem;
  border-left: 3px solid var(--accent);
  color: var(--muted);
}

table { border-collapse: collapse; width: 100%; font-size: 0.9rem; }
th, td { border: 1px solid var(--rule); padding: 0.45rem 0.7rem; text-align: left; vertical-align: top; }
th { background: var(--code-bg); }

.note {
  background: #fffbeb;
  border: 1px solid #fde68a;
  border-radius: 8px;
  padding: 0.6rem 1rem;
  font-size: 0.92rem;
}

@media (max-width: 800px) {
  .layout { flex-direction: column; }
  .sidebar { position: static; width: 100%; height: auto; border-right: none; border-bottom: 1px solid var(--rule); }
}
`;

export interface NavItem {
  id: string;
  title: string;
}

export function Page({
  title,
  nav,
  children,
}: {
  title: string;
  nav: NavItem[];
  children: Children;
}) {
  return (
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{title}</title>
        <style>{css}</style>
      </head>
      <body>
        <div class="layout">
          <aside class="sidebar">
            <div class="brand">
              <a href="/">Sup</a>
            </div>
            <div class="tagline">An extensible markup language</div>
            <nav>
              <ol>
                {nav.map((item) => (
                  <li>
                    <a href={`#${item.id}`}>{item.title}</a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>
          <main class="content">
            <div class="content-inner">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
