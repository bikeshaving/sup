import type {Context} from "@b9g/crank";
import {Interpreter} from "@b9g/sup";
import {standard} from "@b9g/sup/standard";

const interpreter = new Interpreter(standard);

export const DEFAULT_DOC = `\\section Welcome to Sup

Type on the left. Every keystroke parses the source \\b{once} and projects it into every panel on the right \\i{at the same time} — that is the whole idea.

Each tag is a rule you can define, and a rule can contribute to \\i{any} output. Edit anything, or make a mistake to watch the \\b{Errors} panel light up.

\\begin ul
\\- one source
\\- many representations
\\- html, elements, text, and diagnostics at once
\\end

Read more in the \\link{/spec/}{specification}.`;

export interface Outputs {
  html: string;
  text: string;
  elements: unknown;
  errors: Array<{message: string}>;
}

export function project(source: string): Outputs {
  const result = interpreter.interpret(source) as Outputs;
  return {
    html: result.html,
    text: result.text,
    elements: result.elements,
    errors: result.errors,
  };
}

const TABS = ["HTML", "Elements", "Text", "Errors"] as const;
type Tab = (typeof TABS)[number];

export function* Playground(
  this: Context,
  {initial = DEFAULT_DOC}: {initial?: string},
) {
  let source = initial;
  let tab: Tab = "HTML";

  const oninput = (ev: any) => {
    source = ev.target.value;
    this.refresh();
  };
  const select = (next: Tab) => () => {
    tab = next;
    this.refresh();
  };

  for ({} of this) {
    const out = project(source);
    const errorCount = out.errors.length;
    yield (
      <div class="pg">
        <section class="pg-pane pg-editor-pane">
          <div class="pg-label">source</div>
          <textarea
            class="pg-editor"
            spellcheck="false"
            autocapitalize="off"
            autocomplete="off"
            autocorrect="off"
            oninput={oninput}
            value={source}
          />
        </section>
        <section class="pg-pane pg-output-pane">
          <div class="pg-tabs" role="tablist">
            {TABS.map((name) => (
              <button
                class={`pg-tab${name === tab ? " is-active" : ""}${
                  name === "Errors" && errorCount ? " has-errors" : ""
                }`}
                onclick={select(name)}
              >
                {name}
                {name === "Errors" && errorCount ? ` (${errorCount})` : ""}
              </button>
            ))}
          </div>
          <div class="pg-output">
            {tab === "HTML" ? (
              <div class="pg-render" innerHTML={out.html} />
            ) : tab === "Elements" ? (
              <pre class="pg-code">{JSON.stringify(out.elements, null, 2)}</pre>
            ) : tab === "Text" ? (
              <pre class="pg-code">{out.text}</pre>
            ) : errorCount ? (
              <ul class="pg-error-list">
                {out.errors.map((error) => (
                  <li>{error.message}</li>
                ))}
              </ul>
            ) : (
              <div class="pg-empty">No errors — the document is well-formed.</div>
            )}
          </div>
        </section>
      </div>
    );
  }
}
