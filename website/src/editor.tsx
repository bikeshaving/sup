import type {Context} from "@b9g/crank";
import {EditableState} from "@b9g/revise/state.js";
import {CrankEditable} from "@b9g/crankeditable";
import {
  DEFAULT_DOC,
  Outputs,
  SourceHeader,
  SourceLines,
  project,
} from "./playground.tsx";

// Client only: revise's ContentAreaElement extends HTMLElement and CrankEditable
// touches customElements, neither of which exist on the server.
export function* Playground(
  this: Context,
  {initial = DEFAULT_DOC}: {initial?: string},
) {
  // revise owns the text, the selection, and undo/redo. We only render lines
  // from state — no invisible textarea, nothing to keep aligned.
  const state = new EditableState({
    value: initial.endsWith("\n") ? initial : initial + "\n",
  });

  // CrankEditable applies each edit to the state and then dispatches a bubbling
  // "statechange"; re-render the whole playground from the new value.
  this.addEventListener("statechange", () => this.refresh());

  for ({} of this) {
    const source = state.value;
    const started = Date.now();
    const out = project(source);
    const elapsed = Date.now() - started;

    yield (
      <div class="pg">
        <section class="pg-source">
          <SourceHeader />
          <CrankEditable state={state}>
            <pre class="pg-editor" contenteditable="true" spellcheck="false">
              <SourceLines
                source={source}
                keyOf={(_index, offset) => state.keyer.keyAt(offset)}
              />
            </pre>
          </CrankEditable>
        </section>
        <Outputs out={out} elapsed={elapsed} />
      </div>
    );
  }
}
