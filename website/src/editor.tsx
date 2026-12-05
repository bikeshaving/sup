import {Copy} from "@b9g/crank";
import type {Context} from "@b9g/crank";
import {EditableState} from "@b9g/revise/state.js";
import {CrankEditable} from "@b9g/crankeditable";
import {
  BASE_RULES,
  DEFAULT_DOC,
  DEFAULT_RULES,
  Outputs,
  PlainLines,
  SourceHeader,
  SourceLines,
  compileRules,
  defaults,
  project,
} from "./playground.tsx";
import type {Compiled, Tab} from "./playground.tsx";

const withNewline = (text: string) => (text.endsWith("\n") ? text : text + "\n");

// How long to wait after the last keystroke on the rules tab before running
// it. Compiling on every keystroke would execute a lot of half-typed code.
const COMPILE_DELAY = 250;

// Client only: revise's ContentAreaElement extends HTMLElement and CrankEditable
// touches customElements, neither of which exist on the server.
export function* Playground(
  this: Context,
  {initial = DEFAULT_DOC}: {initial?: string},
) {
  // revise owns each editor's text, selection, and undo/redo. We only render
  // lines from state — no invisible textarea, nothing to keep aligned.
  const doc = new EditableState({value: withNewline(initial)});
  const rules = new EditableState({value: withNewline(DEFAULT_RULES)});

  let tab = "document" as Tab;
  // True only while rendering in response to an edit. See the editors below.
  let edited = false;
  // The last rules that compiled, and why the current text does not (if so).
  let compiled: Compiled = defaults;
  let compiledSource = rules.value;
  let problem: string | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const compile = () => {
    compiledSource = rules.value;
    try {
      compiled = compileRules(rules.value);
      problem = null;
    } catch (error: any) {
      problem = error?.message ?? String(error);
    }
  };

  // CrankEditable applies each edit to its state and then dispatches a bubbling
  // "statechange". Re-render at once so the typed text appears; if the rules
  // changed, also compile them once the typing pauses.
  this.addEventListener("statechange", () => {
    edited = true;
    this.refresh();
    if (rules.value !== compiledSource) {
      clearTimeout(timer);
      timer = setTimeout(() => this.refresh(compile), COMPILE_DELAY);
    }
  });
  this.cleanup(() => clearTimeout(timer));

  const select = (next: Tab) => this.refresh(() => (tab = next));

  let first = true;
  for ({} of this) {
    // Decide now, and reset now: code after the `yield` below does not run
    // until the NEXT render, by which time `edited` belongs to that render.
    const renderDocument = first || (edited && tab === "document");
    const renderRules = first || (edited && tab === "rules");
    first = false;
    edited = false;

    const started = Date.now();
    const out = project(doc.value, compiled.interpreter);
    const elapsed = Date.now() - started;

    yield (
      <div class="pg">
        <section class="pg-source">
          <SourceHeader tab={tab} onselect={select} />
          {problem && <div class="pg-problem">rules: {problem}</div>}
          {/* Both editors are mounted once, up front, and the inactive one is
              hidden. An editor can only be mounted while its parent is already
              in the document (revise reads the DOM as it mounts), so they are
              never created on a tab switch.

              An editor is re-rendered only for its own edits. Every other
              refresh (a tab switch, the delayed compile) renders it as
              <Copy />, which leaves its DOM alone. Re-rendering would also
              restore the caret to where the last edit happened, yanking it
              back if you had moved on in the meantime. */}
          <div class="pg-pane" hidden={tab !== "document"}>
            {renderDocument ? (
              <CrankEditable state={doc}>
                <pre
                  class="pg-editor"
                  contenteditable="true"
                  spellcheck="false"
                >
                  <SourceLines
                    source={doc.value}
                    keyOf={(_index, offset) => doc.keyer.keyAt(offset)}
                    diagnostics={out.errors}
                  />
                </pre>
              </CrankEditable>
            ) : (
              <Copy />
            )}
          </div>
          <div class="pg-pane" hidden={tab !== "rules"}>
            {renderRules ? (
              <CrankEditable state={rules}>
                <pre
                  class="pg-editor pg-nowrap"
                  contenteditable="true"
                  spellcheck="false"
                >
                  <PlainLines
                    source={rules.value}
                    keyOf={(_index, offset) => rules.keyer.keyAt(offset)}
                  />
                </pre>
              </CrankEditable>
            ) : (
              <Copy />
            )}
          </div>
          <div class="pg-pane" hidden={tab !== "base"}>
            <pre class="pg-editor pg-nowrap pg-readonly">{BASE_RULES}</pre>
          </div>
        </section>
        <Outputs out={out} elapsed={elapsed} using={compiled.components} />
      </div>
    );
  }
}
