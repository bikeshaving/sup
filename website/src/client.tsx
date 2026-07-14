import {renderer} from "@b9g/crank/dom";
import {Playground} from "./playground.tsx";

// Take over the server-rendered playground and make it interactive.
const root = document.getElementById("playground");
if (root) {
  const initial = root.getAttribute("data-initial") ?? undefined;
  renderer.render(<Playground initial={initial} />, root);
}
