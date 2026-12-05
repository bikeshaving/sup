import type {Children, Context} from "@b9g/crank";
import {jsx} from "@b9g/crank/jsx-tag";
import {Interpreter, Lexer, defineRule} from "@b9g/sup";
import {base} from "@b9g/sup/rules";
import {Sup} from "./crank.tsx";
import type {Components, SupNode} from "./crank.tsx";
// The playground's own rules, as editable JavaScript source.
import defaultRulesSource from "./playground-rules.js.txt";
// The base rules' real source (copied from ../src/rules.ts by the "content"
// script), shown read-only so nothing about the language is hidden.
import baseRulesSource from "./generated/base-rules.ts.txt";

// Everything in this module must be DOM-free: the server imports it to render
// the page, and revise's ContentAreaElement extends HTMLElement, which does not
// exist there. The interactive editor lives in editor.tsx (client only).

interface Segment {
  text: string;
  kind: string | null;
}

// Highlight with the REAL tokenizer, so the highlighter cannot drift from the
// parser. Two details matter:
//
//   * Tokens are sliced from the source by OFFSET, not by value. An escape like
//     "\{" is one token whose value is "{" but whose span is two characters;
//     only the span reproduces the source exactly. The text rendered for a line
//     must equal that line, or the editor's model desyncs from the DOM.
//   * Tokens are split at newlines, because a verbatim group can span lines and
//     the editor renders one keyed element per line.
//
// The tokenizer cannot know everything: a stray "|" is a mistake in prose but
// a cell separator inside a table, and only the rules can tell. Pass the
// interpreter's diagnostics and a stray character is marked as an error only
// where the interpreter reported one.
export function highlightLines(
  source: string,
  diagnostics?: any[],
): Segment[][] {
  const reported =
    diagnostics && new Set(diagnostics.map((d: any) => d.position?.start?.offset));
  const lines = source.split("\n");
  const segments: Segment[][] = lines.map(() => []);
  let line = 0;
  try {
    for (const token of new Lexer(source) as any) {
      const raw = source.slice(
        token.position.start.offset,
        token.position.end.offset,
      );
      const kind =
        token.type === "tag"
          ? "t-tag"
          : token.type === "boundary"
            ? "t-punct"
            : token.type === "error"
              ? !reported || reported.has(token.position.start.offset)
                ? "t-error"
                : "t-punct"
              : null;
      const parts = raw.split("\n");
      for (let i = 0; i < parts.length; i++) {
        if (i > 0) {
          line++;
        }
        if (parts[i] && segments[line]) {
          segments[line].push({text: parts[i], kind});
        }
      }
    }
  } catch {
    return lines.map((text) => (text ? [{text, kind: null}] : []));
  }
  return segments;
}

export const DEFAULT_RULES: string = defaultRulesSource;
export const BASE_RULES: string = baseRulesSource;

// A compiled rules tab: the interpreter built from its rules, and the
// components its element types render through.
export interface Compiled {
  rules: any[];
  interpreter: Interpreter;
  components: Components;
}

// Run the rules tab. Its source is the body of a function that receives
// `defineRule` and `jsx` and returns {rules, components} (or just an array of
// rules). This throws on a syntax error or a bad return value; the editor keeps
// the last version that compiled, so a half-typed edit never blanks the page.
//
// The source is only ever the visitor's own typing, run in their own browser.
export function compileRules(source: string): Compiled {
  const run = new Function("defineRule", "jsx", source);
  const result = run(defineRule, jsx);
  const rules = Array.isArray(result) ? result : result?.rules;
  if (!Array.isArray(rules)) {
    throw new Error("The rules tab must return {rules: [...]}");
  }
  const components =
    (!Array.isArray(result) && (result.components as Components)) || {};
  return {
    rules,
    interpreter: new Interpreter([...base, {rules} as any]),
    components,
  };
}

// The default rules, compiled once. The server render, the static playground,
// and the home page all use these.
export const defaults = compileRules(DEFAULT_RULES);
export const interpreter = defaults.interpreter;
export const components = defaults.components;

export const DEFAULT_DOC = `\\title Why Sup is interesting
\\begin author
\\name Ada Lovelace
\\email ada@example.com
\\end
\\begin tags
markup
documents
structured-data
\\end
\\begin document
\\section One source, every representation

This document is parsed \\b{once}. Everything to the right — the rendered HTML, the element tree, and the metadata — falls out of that \\i{same} parse, together. Type, and watch them all move at once.

The tags at the top never render. They become the document's \\b{metadata}.

I rate it \\rating{4}. And \\code|\\rating| is not built in: it is defined on the \\b{rules} tab, in a few lines of JavaScript you can edit. It renders as stars \\i{and} emits structured data. In the \\b{components} panel it is a live Crank component — click a star, then keep typing.

\\begin ul
\\- edit anything, every panel updates together
\\- type a stray brace to see diagnostics appear
\\end
\\end
`;

export interface Outputs {
  html: string;
  elements: SupNode[];
  metadata: unknown;
  errors: Array<{message: string}>;
}

// A component from the rules tab is the visitor's half-finished code, so it may
// throw while rendering. Catch that here and show it, rather than letting one
// bad component take the whole playground down.
function* Boundary(this: Context, {children}: {children: Children}) {
  for ({children} of this) {
    try {
      yield children;
    } catch (error: any) {
      yield (
        <div class="pg-problem">
          A component threw: {error?.message ?? String(error)}
        </div>
      );
    }
  }
}

export function project(
  source: string,
  using: Interpreter = interpreter,
): Outputs {
  // The editor reinterprets on every keystroke, over half-typed documents. A
  // throwing rule must surface as a diagnostic, never as a blank page.
  try {
    const result = using.interpret(source) as unknown as Outputs;
    return {
      html: result.html,
      elements: result.elements,
      metadata: result.metadata,
      errors: result.errors,
    };
  } catch (error: any) {
    return {
      html: "",
      elements: [],
      metadata: {},
      errors: [{message: error?.message ?? String(error)}],
    };
  }
}

// The lines of the document, highlighted. `keyOf` lets the editable version
// supply revise's stable per-line keys; the static version omits them.
export function SourceLines({
  source,
  keyOf,
  diagnostics,
}: {
  source: string;
  keyOf?: (index: number, offset: number) => unknown;
  diagnostics?: any[];
}) {
  const lines = source.split("\n");
  if (source.endsWith("\n")) {
    lines.pop();
  }
  const segments = highlightLines(source, diagnostics);
  let offset = 0;
  return lines.map((line, index) => {
    const key = keyOf ? keyOf(index, offset) : undefined;
    offset += line.length + 1;
    const parts = segments[index] ?? [];
    return (
      <div key={key}>
        {parts.length ? (
          parts.map((part) =>
            part.kind ? <span class={part.kind}>{part.text}</span> : part.text,
          )
        ) : (
          <br />
        )}
      </div>
    );
  });
}

function Panel({
  name,
  note,
  grow,
  children,
}: {
  name: string;
  note: string;
  grow?: number;
  children: unknown;
}) {
  return (
    <section class="pg-panel" style={`flex: ${grow ?? 1} 1 0;`}>
      <header class="pg-panel-head">
        <span class="pg-panel-name">{name}</span>
        <span class="pg-panel-note">{note}</span>
      </header>
      <div class="pg-panel-body">{children}</div>
    </section>
  );
}

// The gutter and the outputs — every projection of the one parse, visible
// at the same time. Shared by the static and the editable playground.
export function Outputs({
  out,
  elapsed,
  using = components,
}: {
  out: Outputs;
  elapsed: number;
  using?: Components;
}) {
  const errorCount = out.errors.length;
  return (
    <>
      <div class="pg-arrow">
        <div class="pg-arrow-line" />
        <div class="pg-arrow-label">
          one parse
          <br />
          <span class="pg-arrow-time">{elapsed}ms</span>
        </div>
        <div class="pg-arrow-line" />
      </div>
      <div class="pg-outputs">
        {/* The same parse, rendered two ways, side by side: an HTML string
            dropped into the page, and the element tree as live components. */}
        <div class="pg-row" style="flex: 3 1 0;">
          <Panel name="html" note="a string, set as innerHTML">
            <div class="pg-render" innerHTML={out.html} />
          </Panel>
          <Panel name="components" note="elements → live Crank components">
            <div class="pg-render">
              <Boundary>
                <Sup elements={out.elements} components={using} />
              </Boundary>
            </div>
          </Panel>
        </div>
        <Panel name="elements" note="structured tree" grow={2}>
          <pre class="pg-code">{JSON.stringify(out.elements, null, 1)}</pre>
        </Panel>
        <Panel name="metadata" note="extracted record" grow={1}>
          <pre class="pg-code">{JSON.stringify(out.metadata, null, 1)}</pre>
        </Panel>
        <Panel
          name={errorCount ? `errors (${errorCount})` : "errors"}
          note="diagnostics"
          grow={1}
        >
          {errorCount ? (
            <ul class="pg-error-list">
              {out.errors.map((error) => (
                <li>{error.message}</li>
              ))}
            </ul>
          ) : (
            <div class="pg-empty">none — the document is well-formed</div>
          )}
        </Panel>
      </div>
    </>
  );
}

export type Tab = "document" | "rules" | "base";

const TABS: Array<{id: Tab; label: string; note: string}> = [
  {id: "document", label: "document", note: "highlighted by the real tokenizer"},
  {id: "rules", label: "rules", note: "this playground's tags — edit them"},
  {id: "base", label: "base rules", note: "what ships with Sup, read-only"},
];

// The source pane's tabs. Without `onselect` (the server render) they are
// inert; the client swaps in working ones.
export function SourceHeader({
  tab = "document",
  onselect,
}: {
  tab?: Tab;
  onselect?: (tab: Tab) => void;
}) {
  const current = TABS.find(({id}) => id === tab)!;
  return (
    <header class="pg-panel-head pg-tabs">
      {TABS.map(({id, label}) => (
        <button
          type="button"
          class={id === tab ? "pg-tab on" : "pg-tab"}
          aria-pressed={id === tab ? "true" : "false"}
          onclick={onselect && (() => onselect(id))}
        >
          {label}
        </button>
      ))}
      <span class="pg-panel-note">{current.note}</span>
    </header>
  );
}

// Plain text as one keyed element per line: the rules tab's editor.
export function PlainLines({
  source,
  keyOf,
}: {
  source: string;
  keyOf?: (index: number, offset: number) => unknown;
}) {
  const lines = source.split("\n");
  if (source.endsWith("\n")) {
    lines.pop();
  }
  let offset = 0;
  return lines.map((line, index) => {
    const key = keyOf ? keyOf(index, offset) : undefined;
    offset += line.length + 1;
    return <div key={key}>{line || <br />}</div>;
  });
}

// Server-rendered, non-interactive twin of the playground. It paints the same
// markup the editable version does, so the page is complete and readable before
// (and without) JavaScript.
export function StaticPlayground({initial = DEFAULT_DOC}: {initial?: string}) {
  const started = Date.now();
  const out = project(initial);
  const elapsed = Date.now() - started;
  return (
    <div class="pg">
      <section class="pg-source">
        <SourceHeader />
        <div class="pg-pane">
          <pre class="pg-editor">
            <SourceLines source={initial} />
          </pre>
        </div>
      </section>
      <Outputs out={out} elapsed={elapsed} />
    </div>
  );
}
