#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { Interpreter } from "@b9g/sup";
import { base } from "@b9g/sup/rules";

const file = process.argv[2];
if (!file) {
  console.error("usage: sup <file.sup>");
  process.exit(1);
}

const source = readFileSync(file, "utf8");
const { html } = new Interpreter(base).interpret(source);
process.stdout.write(html + "\n");
