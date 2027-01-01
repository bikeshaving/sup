import * as FS from "node:fs";
import * as Path from "node:path";

import {describe, expect, test} from "@b9g/libuild/test";
import fc from "fast-check";

import {
	defineRule,
	Interpreter,
	Lexer,
	parse,
	type RuleExtension,
} from "../src/index.ts";
import {
	base,
	block,
	elements,
	errors,
	html,
	md,
	metadata,
} from "../src/rules.ts";

const metadataTestExt: RuleExtension = {
	rules: [
		{name: "title"},
		{
			name: "author",
			dataType: "object",
			childRules: [{name: "name"}, {name: "email"}],
		},
		{name: "description"},
		{name: "tags", dataType: "array"},
		{
			name: "images",
			dataType: "array",
			childRules: [{name: "name"}, {name: "url"}],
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
): void {
	for (const entry of FS.readdirSync(dirname)) {
		const childDirname = Path.join(dirname, entry);
		if (FS.lstatSync(childDirname).isDirectory()) {
			fixture(childDirname, filename, produce, rootDirname);
		}
		const inputPath = Path.join(childDirname, "input.sup");
		if (!FS.existsSync(inputPath)) {
			continue;
		}

		const input = FS.readFileSync(inputPath, "utf8");
		const basePath = Path.relative(rootDirname, childDirname);
		test(Path.join(basePath, filename), () => {
			const filePath = Path.join(childDirname, filename);
			const expected = FS.existsSync(filePath)
				? FS.readFileSync(filePath, "utf8")
				: undefined;
			const actual = produce(input);
			if (expected == null) {
				console.info(`creating ${filePath}`);
				FS.writeFileSync(filePath, actual);
			} else {
				expect(actual).toBe(expected);
			}
		});
	}
}

const json = (value: unknown) => JSON.stringify(value, null, 2) + "\n";

const fixtureDirname = Path.join(import.meta.dirname, "fixtures");
const README = FS.readFileSync(
	Path.join(import.meta.dirname, "../README.sup"),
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
			fc.property(fc.integer({min: 0, max: README.length - 1}), (i) => {
				const tokens = Array.from(new Lexer(README));
				const lexer1 =
					new Lexer(README.slice(0, i), undefined, {endOfInput: false});
				const tokens1 = Array.from(lexer1);
				const tokens2 = Array.from(new Lexer(README.slice(i), lexer1.state));
				expect(tokens).toEqual(tokens1.concat(tokens2));
			}),
		);
	});

	test("resuming across every offset of an escape document is exact", () => {
		const whole = Array.from(new Lexer(ESCAPES));
		for (let i = 0; i <= ESCAPES.length; i++) {
			const lexer1 =
				new Lexer(ESCAPES.slice(0, i), undefined, {endOfInput: false});
			const tokens1 = Array.from(lexer1);
			const tokens2 = Array.from(new Lexer(ESCAPES.slice(i), lexer1.state));
			expect(tokens1.concat(tokens2)).toEqual(whole);
		}
	});

	describe("names", () => {
		const names = (input: string): string[] =>
			Array.from(new Lexer(input))
				.filter((token) => token.type === "tag")
				.map((token) => (token as {name: string}).name);

		test("a word ends at the first character that is not a letter or digit", () => {
			expect(names("\\alpha+\\beta")).toEqual(["alpha", "beta"]);
			expect(names("f(\\theta) and \\TeX.")).toEqual(["theta", "TeX"]);
			expect(names("\\h1 Title \\sqrt[3]{x}")).toEqual(["h1", "sqrt"]);
			expect(names("\\a_b \\a-b \\a'b")).toEqual(["a", "a", "a"]);
		});

		test("a symbol is a name of one character", () => {
			expect(names("\\- item \\,x \\^{2} \\--")).toEqual(["-", ",", "^", "-"]);
			expect(names("\\\u{1F600}\u{1F600}")).toEqual(["\u{1F600}"]);
		});

		test("letters and digits of any script make a word", () => {
			expect(
				names(
					"\\gr\u00F6\u00DFe{x} \\\u540D\u524D{x} \\\u043F\u0440\u0438\u0432\u0435\u0442!",
				),
			)
				.toEqual([
					"gr\u00F6\u00DFe",
					"\u540D\u524D",
					"\u043F\u0440\u0438\u0432\u0435\u0442",
				]);
			// Arabic-Indic digits, and a letter outside the basic plane.
			expect(names("\\h\u0661 \\\u{1D6FC}+")).toEqual(["h\u0661", "\u{1D6FC}"]);
		});

		test("combining marks stay with the character before them", () => {
			// A decomposed e-acute inside a word, and a heart with its variation
			// selector as a symbol.
			expect(names("\\cafe\u0301. \\\u2764\uFE0F!")).toEqual([
				"cafe\u0301",
				"\u2764\uFE0F",
			]);
		});

		test("a name cut by a chunk boundary resumes as the same name", () => {
			const input = "\\alpha+\\gr\u00F6\u00DFe{x} \\- \\\u2764\uFE0F! \\cafe\u0301. \\\u{1D6FC}2 \\,";
			const whole = Array.from(new Lexer(input));
			for (let i = 0; i <= input.length; i++) {
				// A chunk never ends inside a surrogate pair.
				const unit = input.charCodeAt(i - 1);
				if (unit >= 0xd800 && unit <= 0xdbff) {
					continue;
				}

				const lexer1 =
					new Lexer(input.slice(0, i), undefined, {endOfInput: false});
				const tokens1 = Array.from(lexer1);
				const tokens2 = Array.from(new Lexer(input.slice(i), lexer1.state));
				expect(tokens1.concat(tokens2)).toEqual(whole);
			}
		});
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
			fc.property(fc.integer({min: 0, max: README.length - 1}), (i) => {
				const whole =
					interpreter.interpretPartial(README, undefined, {endOfInput: true});
				const state1 = interpreter.interpretPartial(README.slice(0, i));
				const state2 = interpreter.interpretPartial(README.slice(i), state1, {
					endOfInput: true,
				});
				expect(whole).toEqual(state2);
			}),
		);
	});

	test("resuming across every offset of an escape document is exact", () => {
		const whole =
			interpreter.interpretPartial(ESCAPES, undefined, {endOfInput: true});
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

	describe("raw groups", () => {
		test("a group says whether it was written between pipes", () => {
			const seen: boolean[][] = [];
			const probe = defineRule({
				name: "probe",
				outputs: {
					html: {
						inline: (g) => {
							seen.push([...Array(g.length).keys()].map((i) => g[i].raw));
							seen.push([g.body.raw]);
							return "";
						},
					},
				},
			});
			new Interpreter([...base, {rules: [probe]}])
				.interpret("\\probe{a}|b|{c}||d|| and \\probe");
			expect(seen).toEqual([[false, true, false, true], [true], [], [false]]);
		});

		test("a line, a block and a cell are not raw", () => {
			const seen: Record<string, boolean> = {};
			const row = defineRule({
				name: "row",
				separator: ",",
				outputs: {
					html: {
						line: (g) => {
							seen.cell = g[0].raw;
							seen.line = g.body.raw;
							return "";
						},
						block: (g) => {
							seen.block = g.body.raw;
							return "";
						},
					},
				},
			});
			new Interpreter([...base, {rules: [row]}])
				.interpret("\\begin row\na,b\n\\end\n");
			expect(seen).toEqual({cell: false, line: false, block: false});
		});
	});

	describe("stray braces", () => {
		const html = (input: string): string =>
			new Interpreter(base).interpret(input).html;
		const errors = (input: string): string[] =>
			new Interpreter(base).interpret(input).errors
				.map((error: {message: string}) => error.message);

		test("a stray pair does not close the group around it", () => {
			expect(html("\\b{x {y} z} w")).toBe("<p><strong>x {y} z</strong> w</p>");
			expect(errors("\\b{x {y} z} w"))
				.toEqual(['Unexpected "{"', 'Unexpected "}"']);
		});

		test("stray pairs nest, and hold tags", () => {
			expect(html("\\b{a {b {c} \\i{d}} e}"))
				.toBe("<p><strong>a {b {c} <em>d</em>} e</strong></p>");
			expect(html("\\b{x^{2} + \\i{y}_{i}}"))
				.toBe("<p><strong>x^{2} + <em>y</em>_{i}</strong></p>");
		});

		test("a brace after text that follows a tag pairs too", () => {
			expect(html("\\b{\\i[3]{x} y}"))
				.toBe("<p><strong>[3]{x} y</strong></p>");
		});

		test("an escaped brace is text and pairs with nothing", () => {
			expect(html("\\b{a \\{ b} c")).toBe("<p><strong>a { b</strong> c</p>");
			expect(errors("\\b{a \\{ b} c")).toEqual([]);
		});

		test("an unclosed group runs to the end of its line, and says so", () => {
			expect(html("\\b{abc")).toBe("<p><strong>abc</strong></p>");
			expect(errors("\\b{abc")).toEqual(['Unclosed "{"']);
			expect(html("\\b{a \\i{b} c")).toBe(
				"<p><strong>a <em>b</em> c</strong></p>",
			);
			expect(errors("\\b{a\nb}")).toEqual(['Unclosed "{"', 'Unexpected "}"']);
			expect(errors("\\h1{x")).toEqual(['Unclosed "{"']);
		});

		test("an unclosed escape group runs to the end of the document", () => {
			expect(html("\\code||a\nb")).toBe("<p><code>a\nb</code></p>");
			expect(errors("\\code||a\nb")).toEqual(['Unclosed "||"']);
		});

		test("a pair does not reach across lines", () => {
			expect(html("a { b\n\\b{c } d}\n"))
				.toBe("<p>a { b</p><p><strong>c</strong> d}</p>");
		});

		test("resuming inside a stray pair is exact", () => {
			const input = "\\b{x {y {z}} w} and {a} }\n";
			const whole = Array.from(new Lexer(input));
			for (let i = 0; i <= input.length; i++) {
				const lexer1 =
					new Lexer(input.slice(0, i), undefined, {endOfInput: false});
				const tokens1 = Array.from(lexer1);
				const tokens2 = Array.from(new Lexer(input.slice(i), lexer1.state));
				expect(tokens1.concat(tokens2)).toEqual(whole);
			}
		});
	});

	describe("line tags", () => {
		const show = (g: any): string =>
			`[${Array.from({length: g.length}, (_, i) => g[i].html).join("|")}](${g.body.html})`;
		const term = defineRule({
			name: "term",
			aliases: ["entry"],
			outputs: {
				html: {
					inline: (g) => `<i>${show(g)}</i>`,
					line: (g) => `<l>${show(g)}</l>`,
				},
			},
		});
		const interpreter = new Interpreter([...base, {rules: [term]}]);
		const html = (input: string): string => interpreter.interpret(input).html;

		test("a line slot gets its tag's groups, and the rest of the line", () => {
			expect(html("\\term{a}{\\b{b}}|c| rest \\i{of} line"))
				.toBe("<l>[a|<strong>b</strong>|c](rest <em>of</em> line)</l>");
			expect(html("  \\entry{a} rest\n")).toBe("<l>[a](rest)</l>");
			expect(html("\\term{a}")).toBe("<l>[a]()</l>");
			expect(html("\\term rest")).toBe("<l>[](rest)</l>");
		});

		test("the same tag later in a line is inline", () => {
			expect(html("x \\term{a} y")).toBe("<p>x <i>[a](a)</i> y</p>");
			expect(html("\\term{a} \\term{b}"))
				.toBe("<l>[a](<i>[b](b)</i>)</l>");
		});

		test("with no line slot, the line keeps its tag's inline rendering", () => {
			expect(html("\\b{x} y")).toBe("<p><strong>x</strong> y</p>");
		});

		test("a container's line slot sees a child line whole", () => {
			expect(html("\\begin ul\n\\b{x} y\n\\nope{x} y\n\\end\n"))
				.toBe("<ul><li><strong>x</strong> y</li><li>x y</li></ul>");
		});

		test("a default rule's line slot sees every line whole", () => {
			const fallback = new Interpreter([
				...base,
				{
					defaultRule: defineRule({
						outputs: {
							html: {
								// A tagged line reaches its container as a block.
								line: (g, scope) =>
									scope.type === "block" ? g.body.html : `<d>${show(g)}</d>`,
							},
						},
					}),
				},
			]);
			expect(fallback.interpret("\\nope{x} y").html).toBe("<d>[](x y)</d>");
		});

		test("base line tags take their text either way", () => {
			expect(html("\\h1{A} b")).toBe("<h1>A b</h1>");
			expect(html("\\h1{A}")).toBe("<h1>A</h1>");
		});

		test("resuming at every offset gives the same result", () => {
			const source = "\\term{a}{b} rest \\b{x}\n\\begin ul\n\\- \\term{c} d\n\\end\n";
			const whole =
				interpreter.interpretPartial(source, undefined, {endOfInput: true});
			for (let i = 0; i <= source.length; i++) {
				const state = interpreter.interpretPartial(source.slice(0, i));
				expect(
					interpreter.interpretPartial(source.slice(i), state, {
						endOfInput: true,
					}),
				).toEqual(whole);
			}
		});
	});

	describe("list items", () => {
		const html = (input: string): string =>
			new Interpreter(base).interpret(input).html;

		test("an item of one line is tight, blank lines or not", () => {
			expect(html("\\begin ul\n\\- one\n\n\\- \\b{two}\n\\end\n"))
				.toBe("<ul><li>one</li><li><strong>two</strong></li></ul>");
		});

		test("an item that holds more keeps its paragraphs", () => {
			expect(html("\\begin ul\n\\- one\nmore\n\\- two\n\\end\n"))
				.toBe("<ul><li><p>one</p><p>more</p></li><li>two</li></ul>");
		});
	});

	test("a rule list type-checks as written", () => {
		const {metadata: data} = new Interpreter([
			...base,
			{
				rules: [
					defineRule({name: "x"}),
					{name: "title"},
					{name: "tags", dataType: "array"},
				],
			},
		]).interpret("\\title T\n\\begin tags\na\nb\n\\end\n");
		expect(data).toEqual({title: "T", tags: ["a", "b"]});
	});

	describe("absent groups", () => {
		test("a tag with no groups reads each output's empty value", () => {
			const seen: Record<string, unknown> = {};
			const probe = defineRule({
				name: "probe",
				outputs: {
					html: {
						inline: (g) => {
						seen.length = g.length;
						seen.html = g.body.html;
						seen.text = g.body.text;
						seen.elements = g.body.elements;
						return "";
						},
					},
				},
			});
			new Interpreter([...base, {rules: [probe]}]).interpret("a \\probe b");
			expect(seen).toEqual({length: 0, html: "", text: "", elements: []});
		});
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
			).toBe("## S\n\nx\n\n### T\n\ny\n");
		});

		test("base does not include it", () => {
			expect("md" in (new Interpreter(base).interpret("x\n") as any)).toBe(
				false,
			);
		});

		test("resuming at every offset gives the same result", () => {
			const source =
				"\\h1 T\n\\begin ul\n\\- a \\code|`b`|\n\\end\n\\codeblock{x}|||\nq\n|||\n";
			const whole =
				markdown.interpretPartial(source, undefined, {endOfInput: true});
			for (let i = 0; i <= source.length; i++) {
				const state = markdown.interpretPartial(source.slice(0, i));
				expect(
					markdown.interpretPartial(source.slice(i), state, {endOfInput: true}),
				).toEqual(whole);
			}
		});
	});

	describe("separator", () => {
		const cells = (g: any) => Array.from({length: g.length}, (_, i) => g[i]);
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
										`<tr>${cells(g).map((c) => `<td>${c.html}</td>`).join("")}</tr>`,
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
			const out: any =
				pipes.interpret("\\begin grid\n\\code|a| | \\code|\\b{x}|\n\\end\n");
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
			const whole =
				pipes.interpretPartial(source, undefined, {endOfInput: true});
			for (let i = 0; i <= source.length; i++) {
				const state = pipes.interpretPartial(source.slice(0, i));
				expect(
					pipes.interpretPartial(source.slice(i), state, {endOfInput: true}),
				).toEqual(whole);
			}
		});

		test("a separator must be one ordinary character", () => {
			expect(() => defineRule({name: "x", separator: "||"})).toThrow();
			expect(() => defineRule({name: "x", separator: "{"})).toThrow();
			expect(() => defineRule({name: "x", separator: " "})).toThrow();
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
			Path.join(fixtureDirname, "metadata"),
			"metadata.json",
			(input) => json(interpreter.interpret(input).metadata),
			fixtureDirname,
		);
	});
});
