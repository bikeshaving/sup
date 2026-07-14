import {renderer} from "@b9g/crank/dom";
import {Playground} from "./editor.tsx";

// The server paints a static twin of the playground so the page is complete
// without JavaScript. Swap it for the interactive, revise-backed editor. We
// clear first because render() would otherwise append a second copy alongside
// the server-rendered markup.
const root = document.getElementById("playground");
if (root) {
  const initial = root.getAttribute("data-initial") ?? undefined;
  root.innerHTML = "";
  renderer.render(<Playground initial={initial} />, root);
}
