#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { Interpreter } from "@b9g/sup";
import { base, md } from "@b9g/sup/rules";

const usage = "usage: sup <file.sup> [--output html|md|text|elements|metadata]";
const args = process.argv.slice(2);
let file;
let output = "html";
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--output" || args[i] === "-o") {
    output = args[++i];
  } else if (args[i].startsWith("--output=")) {
    output = args[i].slice("--output=".length);
  } else {
    file = args[i];
  }
}

const outputs = ["html", "md", "text", "elements", "metadata"];
if (!file || !outputs.includes(output)) {
  console.error(usage);
  process.exit(1);
}

const source = readFileSync(file, "utf8");
const result = new Interpreter([...base, md]).interpret(source);
const value = result[output];
process.stdout.write(
  typeof value === "string"
    ? value.replace(/\n*$/, "\n")
    : JSON.stringify(value ?? null, null, 2) + "\n",
);
