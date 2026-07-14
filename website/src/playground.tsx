import type {Context} from "@b9g/crank";
import {Interpreter, Lexer, defineRule} from "@b9g/sup";
import {standard} from "@b9g/sup/standard";

const ESCAPES: Record<string, string> = {"&": "&amp;", "<": "&lt;", ">": "&gt;"};
const escapeHtml = (s: string) => s.replace(/[&<>]/g, (c) => ESCAPES[c]);

// Highlight with the REAL tokenizer, so the highlighter can never drift from
// the parser. Tokens are sliced out of the source by offset rather than by
// value: an escape like "\{" is one token whose value is "{" but whose span is
// two characters, and only the span reproduces the source exactly — which is
// what keeps this overlay aligned with the textarea underneath it.
export function highlight(source: string): string {
  let out = "";
  try {
    for (const token of new Lexer(source) as any) {
      const raw = escapeHtml(
        source.slice(token.position.start.offset, token.position.end.offset),
      );
      const kind =
        token.type === "tag"
          ? "t-tag"
          : token.type === "boundary"
            ? "t-punct"
            : token.type === "error"
              ? "t-error"
              : null;
      out += kind ? `<span class="${kind}">${raw}</span>` : raw;
    }
  } catch {
    return escapeHtml(source);
  }
  // A trailing newline keeps the last line height in sync with the textarea.
  return out + "\n";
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
\\end`;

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

export function* Playground(
  this: Context,
  {initial = DEFAULT_DOC}: {initial?: string},
) {
  let source = initial;

  const oninput = (ev: any) => {
    source = ev.target.value;
    this.refresh();
  };

  // Keep the highlight layer glued to the textarea as it scrolls.
  const onscroll = (ev: any) => {
    const pre = ev.target.previousElementSibling as HTMLElement | null;
    if (pre) {
      pre.scrollTop = ev.target.scrollTop;
      pre.scrollLeft = ev.target.scrollLeft;
    }
  };

  for ({} of this) {
    const started = Date.now();
    const out = project(source);
    const elapsed = Date.now() - started;
    const errorCount = out.errors.length;

    yield (
      <div class="pg">
        <section class="pg-source">
          <header class="pg-panel-head">
            <span class="pg-panel-name">source</span>
            <span class="pg-panel-note">highlighted by the real tokenizer</span>
          </header>
          <div class="pg-editor-wrap">
            <pre class="pg-highlight" innerHTML={highlight(source)} />
            <textarea
              class="pg-editor"
              spellcheck="false"
              autocapitalize="off"
              autocomplete="off"
              oninput={oninput}
              onscroll={onscroll}
              value={source}
            />
          </div>
        </section>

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
      </div>
    );
  }
}
