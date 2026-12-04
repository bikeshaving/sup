import {renderer} from "@b9g/crank/dom";
import {PageBody} from "./docs.tsx";
import {LiveExample} from "./example-live.tsx";

// The server rendered this page from its Sup source. Render it again here, from
// the same source, with the examples swapped for editable ones. We clear first
// (rather than hydrate) because the live example's markup differs from the
// static one: revise wraps the editor in a <content-area>.
const root = document.getElementById("doc");
const slug = root?.getAttribute("data-page");
if (root && slug) {
  root.innerHTML = "";
  renderer.render(<PageBody slug={slug} using={{example: LiveExample}} />, root);
  // Clearing the page drops the scroll position of a #fragment link.
  if (location.hash) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
}
