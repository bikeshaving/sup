import * as fs from "node:fs";
import * as path from "node:path";
import { describe, test, expect } from "bun:test";
import fc from "fast-check";

import { Interpreter, Lexer, defineRule, parse } from "../src/index";
import {
  base,
  block,
  errors,
  html,
  elements,
  md,
  metadata,
} from "../src/rules";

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
    block,
    errors,
    html,
    elements,
    metadata,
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

  describe("md", () => {
    const markdown = new Interpreter([...base, md]);
    const render = (source: string): string =>
      (markdown.interpret(source) as any).md;

    test("inline tags, headings and paragraphs", () => {
      expect(
        render("\\h2 Title\nSome \\b{bold}, \\i{italic}, \\strike{old}.\n"),
      ).toBe("## Title\n\nSome **bold**, *italic*, ~~old~~.\n\n");
    });

    test("links and images", () => {
      expect(
        render("\\link{https://a.b/c d}{text} \\link{u} \\image{i.png}{alt}\n"),
      ).toBe("[text](<https://a.b/c d>) [u](u) ![alt](i.png)\n\n");
    });

    test("text that looks like Markdown is escaped", () => {
      expect(render("a *b* _c_ [d] <e>\n# x\n1. y\n- z\n")).toBe(
        "a \\*b\\* \\_c\\_ \\[d\\] \\<e>\n\n\\# x\n\n1\\. y\n\n\\- z\n\n",
      );
    });

    test("code is verbatim, with a fence longer than its backticks", () => {
      expect(render("\\code|a*b| \\code|x `y` z| \\code|`q`|\n")).toBe(
        "`a*b` ``x `y` z`` `` `q` ``\n\n",
      );
      expect(render("\\codeblock{js}|||\nconst a = `*`;\n```\n|||\n")).toBe(
        "````js\nconst a = `*`;\n```\n````\n\n",
      );
    });

    test("lists nest and items keep their later lines", () => {
      expect(
        render(
          "\\begin ul\n\\- one\n\\- two\nmore\n\\begin ol\nx\ny\n\\end\n\\end\n",
        ),
      ).toBe("- one\n- two\n\n  more\n\n  1. x\n  1. y\n\n");
    });

    test("blockquotes prefix every line", () => {
      expect(
        render("\\begin blockquote\na\n\\begin ul\nb\n\\end\n\\end\n"),
      ).toBe("> a\n>\n> - b\n\n");
    });

    test("sections become headings, and only the document body is rendered", () => {
      expect(
        render(
          "\\title T\n\\begin document\n\\section S\nx\n\\subsection T\ny\n\\end\n",
        ),
      ).toBe("# S\n\nx\n\n## T\n\ny\n");
    });

    test("base does not include it", () => {
      expect("md" in (new Interpreter(base).interpret("x\n") as any)).toBe(
        false,
      );
    });

    test("resuming at every offset gives the same result", () => {
      const source =
        "\\h1 T\n\\begin ul\n\\- a \\code|`b`|\n\\end\n\\codeblock{x}|||\nq\n|||\n";
      const whole = markdown.interpretPartial(source, undefined, {
        endOfInput: true,
      });
      for (let i = 0; i <= source.length; i++) {
        const state = markdown.interpretPartial(source.slice(0, i));
        expect(
          markdown.interpretPartial(source.slice(i), state, {
            endOfInput: true,
          }),
        ).toEqual(whole);
      }
    });
  });

  describe("separator", () => {
    const cells = (g: any) => Array.from({ length: g.length }, (_, i) => g[i]);
    const grid = (separator: string) =>
      new Interpreter([
        block,
        errors,
        html,
        elements,
        {
          rules: [
            defineRule({
              name: "grid",
              separator,
              outputs: {
                html: {
                  line: (g) =>
                    `<tr>${cells(g)
                      .map((c) => `<td>${c.html}</td>`)
                      .join("")}</tr>`,
                  block: (g) => `<table>${g.body.html}</table>`,
                },
              },
            }),
          ],
        },
      ]);
    const pipes = grid("|");
    const commas = grid(",");

    test("each line of the block is split into cells", () => {
      const out: any = pipes.interpret("\\begin grid\na | b | c\n\\end\n");
      expect(out.html).toBe(
        "<table><tr><td>a</td><td>b</td><td>c</td></tr></table>",
      );
      expect(out.errors).toEqual([]);
      expect(out.text).toBe("a | b | c\n");
    });

    test("cells hold inline tags, and a separator inside a group stays put", () => {
      const out: any = commas.interpret(
        "\\begin grid\n\\code{x}, a \\b{b, c} d, \\i{e}\n\\end\n",
      );
      expect(out.html).toBe(
        "<table><tr><td><code>x</code></td><td>a <strong>b, c</strong> d</td><td><em>e</em></td></tr></table>",
      );
    });

    test("a pipe group touching its tag is still verbatim", () => {
      const out: any = pipes.interpret(
        "\\begin grid\n\\code|a| | \\code|\\b{x}|\n\\end\n",
      );
      expect(out.html).toBe(
        "<table><tr><td><code>a</code></td><td><code>\\b{x}</code></td></tr></table>",
      );
      expect(out.errors).toEqual([]);
    });

    test("an escaped pipe is text, and a run of pipes is empty cells", () => {
      const out: any = pipes.interpret("\\begin grid\na \\| b || c\n\\end\n");
      expect(out.html).toBe(
        "<table><tr><td>a | b</td><td></td><td>c</td></tr></table>",
      );
    });

    test("the separator means nothing outside the block", () => {
      const out: any = pipes.interpret("\\begin grid\na | b\n\\end\nc | d\n");
      expect(out.html).toBe(
        "<table><tr><td>a</td><td>b</td></tr></table><p>c | d</p>",
      );
      expect(out.errors.length).toBe(1);
    });

    test("resuming at every offset gives the same result", () => {
      const source =
        "\\begin grid\n| \\code|a| | \\b{b | c} |\nd || e\n\\end\n";
      const whole = pipes.interpretPartial(source, undefined, {
        endOfInput: true,
      });
      for (let i = 0; i <= source.length; i++) {
        const state = pipes.interpretPartial(source.slice(0, i));
        expect(
          pipes.interpretPartial(source.slice(i), state, { endOfInput: true }),
        ).toEqual(whole);
      }
    });

    test("a separator must be one ordinary character", () => {
      expect(() => defineRule({ name: "x", separator: "||" })).toThrow();
      expect(() => defineRule({ name: "x", separator: "{" })).toThrow();
      expect(() => defineRule({ name: "x", separator: " " })).toThrow();
    });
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
