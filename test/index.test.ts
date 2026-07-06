import * as fs from "node:fs";
import * as path from "node:path";
import { describe, test, expect } from "bun:test";
import fc from "fast-check";

import { Interpreter, Lexer, parse } from "../src/index";
import * as baseExt from "../src/rules/base";
import * as errorsExt from "../src/rules/errors";
import * as htmlExt from "../src/rules/html";
import * as elementsExt from "../src/rules/elements";
import * as metadataExt from "../src/rules/metadata";

const metadataTestExt = {
  rules: [
    { name: "title" },
    {
      name: "author",
      dataType: "object",
      childRules: [{ name: "name" }, { name: "email" }],
    },
    { name: "description" },
    { name: "tags", dataType: "array" },
    {
      name: "images",
      dataType: "array",
      childRules: [{ name: "name" }, { name: "url" }],
    },
  ],
};

// Walk the fixtures tree and register one golden-file test per fixture for the
// given output `filename`. `produce(input)` returns the serialized output; if the
// expected file is missing it is written (so new fixtures are captured), otherwise
// the output must match it exactly.
function fixture(
  dirname: string,
  filename: string,
  produce: (input: string) => string,
  rootDirname: string = dirname,
) {
  for (const entry of fs.readdirSync(dirname)) {
    const childDirname = path.join(dirname, entry);
    if (fs.lstatSync(childDirname).isDirectory()) {
      fixture(childDirname, filename, produce, rootDirname);
    }
    let input: string;
    try {
      input = fs.readFileSync(path.join(childDirname, "input.sup"), "utf8");
    } catch {
      continue;
    }
    const basePath = path.relative(rootDirname, childDirname);
    test(path.join(basePath, filename), () => {
      const filePath = path.join(childDirname, filename);
      let expected: string | undefined;
      try {
        expected = fs.readFileSync(filePath, "utf8");
      } catch {
        /* missing — will be created below */
      }
      const actual = produce(input);
      if (expected == null) {
        console.log(`creating ${filePath}`);
        fs.writeFileSync(filePath, actual);
      } else {
        expect(actual).toBe(expected);
      }
    });
  }
}

const json = (value: unknown) => JSON.stringify(value, null, 2) + "\n";

const fixtureDirname = path.join(import.meta.dir, "fixtures");
const README = fs.readFileSync(
  path.join(import.meta.dir, "../README.sup"),
  "utf8",
);

// A document exercising every backslash escape (\{ \} \\ \|), stray specials,
// escapes inside a group, and blocks — so incremental resumption is tested where
// a chunk boundary can land mid-escape. The README has no escapes, so it would
// not otherwise cover this.
const ESCAPES = [
  "Literal \\{ \\} \\\\ \\| here.",
  "\\b{brace \\} in group} and stray } plus |.",
  "\\begin{steps}",
  "\\- one \\{ two",
  "\\end",
  "",
].join("\n");

describe("lexer", () => {
  test("two partial lexes equal a single lex", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: README.length - 1 }), (i) => {
        const tokens = Array.from(new Lexer(README));
        const lexer1 = new Lexer(README.slice(0, i), undefined, {
          endOfInput: false,
        });
        const tokens1 = Array.from(lexer1);
        const tokens2 = Array.from(new Lexer(README.slice(i), lexer1.state));
        expect(tokens).toEqual(tokens1.concat(tokens2));
      }),
    );
  });

  test("resuming across every offset of an escape document is exact", () => {
    const whole = Array.from(new Lexer(ESCAPES));
    for (let i = 0; i <= ESCAPES.length; i++) {
      const lexer1 = new Lexer(ESCAPES.slice(0, i), undefined, {
        endOfInput: false,
      });
      const tokens1 = Array.from(lexer1);
      const tokens2 = Array.from(new Lexer(ESCAPES.slice(i), lexer1.state));
      expect(tokens1.concat(tokens2)).toEqual(whole);
    }
  });

  describe("fixtures", () => {
    fixture(fixtureDirname, "tokens.json", (input) =>
      json(Array.from(new Lexer(input))),
    );
  });
});

describe("parser", () => {
  test("parses the README without throwing", () => {
    expect(() => parse(README)).not.toThrow();
  });

  describe("fixtures", () => {
    fixture(fixtureDirname, "cst.json", (input) => json(parse(input)));
  });
});

describe("interpreter", () => {
  const interpreter = new Interpreter([
    baseExt,
    errorsExt,
    htmlExt,
    elementsExt,
    metadataExt,
    metadataTestExt,
  ]);

  test("two partial interpretations equal a single interpretation", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: README.length - 1 }), (i) => {
        const whole = interpreter.interpretPartial(README, undefined, {
          endOfInput: true,
        });
        const state1 = interpreter.interpretPartial(README.slice(0, i));
        const state2 = interpreter.interpretPartial(README.slice(i), state1, {
          endOfInput: true,
        });
        expect(whole).toEqual(state2);
      }),
    );
  });

  test("resuming across every offset of an escape document is exact", () => {
    const whole = interpreter.interpretPartial(ESCAPES, undefined, {
      endOfInput: true,
    });
    for (let i = 0; i <= ESCAPES.length; i++) {
      const state1 = interpreter.interpretPartial(ESCAPES.slice(0, i));
      const state2 = interpreter.interpretPartial(ESCAPES.slice(i), state1, {
        endOfInput: true,
      });
      expect(state2).toEqual(whole);
    }
  });

  test("resuming from a snapshot is non-destructive (safe to reuse)", () => {
    // An editor keeps a per-line state and re-runs from it on each edit; a
    // resume must not mutate the snapshot it was given.
    for (let i = 0; i <= ESCAPES.length; i++) {
      const snapshot = interpreter.interpretPartial(ESCAPES.slice(0, i));
      const frozen = JSON.parse(JSON.stringify(snapshot));
      const first = interpreter.interpretPartial(ESCAPES.slice(i), snapshot, {
        endOfInput: true,
      });
      const second = interpreter.interpretPartial(ESCAPES.slice(i), snapshot, {
        endOfInput: true,
      });
      expect(second).toEqual(first);
      // The snapshot itself is unchanged after being used.
      expect(JSON.parse(JSON.stringify(snapshot))).toEqual(frozen);
    }
  });

  describe("fixtures", () => {
    fixture(
      fixtureDirname,
      "text.txt",
      (input) => interpreter.interpret(input).text,
    );
    fixture(fixtureDirname, "errors.json", (input) =>
      json(interpreter.interpret(input).errors),
    );
    fixture(
      fixtureDirname,
      "html.html",
      (input) => interpreter.interpret(input).html,
    );
    fixture(fixtureDirname, "elements.json", (input) =>
      json(interpreter.interpret(input).elements),
    );

    fixture(
      path.join(fixtureDirname, "metadata"),
      "metadata.json",
      (input) => json(interpreter.interpret(input).metadata),
      fixtureDirname,
    );
  });
});
