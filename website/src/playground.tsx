import {Interpreter, Lexer, defineRule} from "@b9g/sup";
import {standard} from "@b9g/sup/standard";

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
export function highlightLines(source: string): Segment[][] {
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
              ? "t-error"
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

// A tag defined in a handful of lines: it renders as stars AND emits structured
// data. Same tag, same parse, two outputs — the whole idea, in miniature.
// Slots must tolerate a missing group: while you are typing "\rating" the group
// does not exist yet, and a rule that assumes g[0] would take the page down.
const rating = defineRule({
  name: "rating",
  outputs: {
    html: {
      inline: (g: any) =>
        g.length === 0
          ? ""
          : `<span class="stars">${"★".repeat(Number(g[0].text) || 0)}</span>`,
    },
    elements: {
      inline: (g: any) =>
        g.length === 0
          ? []
          : [{type: "rating", props: {value: Number(g[0].text) || 0}}],
    },
  },
});

// Metadata tags: declared before \begin document, they never render — they
// become the document's structured record.
const demoRules = {
  rules: [
    {name: "title"},
    {name: "tags", dataType: "array"},
    {
      name: "author",
      dataType: "object",
      childRules: [{name: "name"}, {name: "email"}],
    },
    rating,
  ],
};

const interpreter = new Interpreter([...standard, demoRules as any]);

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

I rate it \\rating{5}. And \\code|\\rating| is a tag defined in six lines of JavaScript: it renders as stars \\i{and} emits structured data. \\b{One tag, both outputs.}

\\begin ul
\\- edit anything, every panel updates together
\\- type a stray brace to see diagnostics appear
\\end
\\end
`;

export interface Outputs {
  html: string;
  elements: unknown;
  metadata: unknown;
  errors: Array<{message: string}>;
}

export function project(source: string): Outputs {
  // The editor reinterprets on every keystroke, over half-typed documents. A
  // throwing rule must surface as a diagnostic, never as a blank page.
  try {
    const result = interpreter.interpret(source) as Outputs;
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
}: {
  source: string;
  keyOf?: (index: number, offset: number) => unknown;
}) {
  const lines = source.split("\n");
  if (source.endsWith("\n")) {
    lines.pop();
  }
  const segments = highlightLines(source);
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

// The gutter and the four outputs — every projection of the one parse, visible
// at the same time. Shared by the static and the editable playground.
export function Outputs({out, elapsed}: {out: Outputs; elapsed: number}) {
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
        <Panel name="html" note="rendered" grow={2}>
          <div class="pg-render" innerHTML={out.html} />
        </Panel>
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

export function SourceHeader() {
  return (
    <header class="pg-panel-head">
      <span class="pg-panel-name">source</span>
      <span class="pg-panel-note">highlighted by the real tokenizer</span>
    </header>
  );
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
        <pre class="pg-editor">
          <SourceLines source={initial} />
        </pre>
      </section>
      <Outputs out={out} elapsed={elapsed} />
    </div>
  );
}
