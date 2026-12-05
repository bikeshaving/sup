import type {Context} from "@b9g/crank";
import {EditableState} from "@b9g/revise/state.js";
import {CrankEditable} from "@b9g/crankeditable";
import {ExampleResult, diagnose} from "./docs.tsx";
import {SourceLines} from "./playground.tsx";

// The browser's version of an \example: the same figure the server rendered,
// but the source is a real editor and the result follows it as you type.
//
// Client only: revise's ContentAreaElement extends HTMLElement and CrankEditable
// touches customElements, neither of which exist on the server.
export function* LiveExample(this: Context, {source}: {source: string}) {
  const state = new EditableState({
    value: source.endsWith("\n") ? source : source + "\n",
  });

  // Stop the event here: each example is its own little editor, and nothing
  // above it needs to re-render when one changes.
  this.addEventListener("statechange", (event) => {
    event.stopPropagation();
    this.refresh();
  });

  for ({} of this) {
    yield (
      <figure class="example live">
        <CrankEditable state={state}>
          <pre
            class="example-source"
            contenteditable="true"
            spellcheck="false"
            aria-label="Editable Sup example"
          >
            <SourceLines
              source={state.value}
              diagnostics={diagnose(state.value.replace(/\n$/, ""))}
              keyOf={(_index, offset) => state.keyer.keyAt(offset)}
            />
          </pre>
        </CrankEditable>
        <ExampleResult source={state.value.replace(/\n$/, "")} />
      </figure>
    );
  }
}
