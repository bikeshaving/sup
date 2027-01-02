#!/usr/bin/env node
import {readFileSync} from "node:fs";
import {parseArgs} from "node:util";

import {Interpreter} from "@b9g/sup";
import {base, md} from "@b9g/sup/rules";

const outputs = ["html", "md", "text", "elements", "metadata"];
const usage = `usage: sup <file.sup> [--output ${outputs.join("|")}]`;

function fail(message) {
	console.error(`sup: ${message}\n${usage}`);
	process.exit(1);
}

let args;
try {
	args = parseArgs({
		allowPositionals: true,
		options: {
			output: {type: "string", short: "o", default: "html"},
			help: {type: "boolean", short: "h"},
		},
	});
} catch (err) {
	fail(err.message);
}

if (args.values.help) {
	console.log(usage);
	process.exit(0);
}

const {output} = args.values;
if (!outputs.includes(output)) {
	fail(`unknown output "${output}"`);
}

if (args.positionals.length !== 1) {
	fail(args.positionals.length ? "expected one file" : "expected a file");
}

const [file] = args.positionals;
let source;
try {
	source = readFileSync(file, "utf8");
} catch (err) {
	fail(`cannot read "${file}" (${err.code})`);
}

const result = new Interpreter([...base, md]).interpret(source);
const value = result[output];
process.stdout.write(
	typeof value === "string"
		? value.replace(/\n*$/, "\n")
		: JSON.stringify(value ?? null, null, 2) + "\n",
);
