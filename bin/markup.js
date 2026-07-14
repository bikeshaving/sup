#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { Interpreter } from "@b9g/sup";
import { standard } from "@b9g/sup/standard";

const file = process.argv[2];
if (!file) {
  console.error("usage: sup <file.sup>");
  process.exit(1);
}

const source = readFileSync(file, "utf8");
const { html } = new Interpreter(standard).interpret(source);
process.stdout.write(html + "\n");
