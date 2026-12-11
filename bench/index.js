// Times a parse of the README. Build first: it measures what npm gets.
import {readFileSync} from "node:fs";

import {parse} from "../dist/index.js";

const readme = readFileSync(new URL("../README.sup", import.meta.url), "utf8");
const rounds = 2000;
for (let i = 0; i < 200; i++) {
	parse(readme);
}

const start = performance.now();
for (let i = 0; i < rounds; i++) {
	parse(readme);
}

const each = (performance.now() - start) / rounds;
console.log(
	`parse#readme: ${Math.round(1000 / each)} ops/sec (${each.toFixed(3)} ms each)`,
);
