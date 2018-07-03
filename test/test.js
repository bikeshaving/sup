/* eslint-env mocha */
import { use, expect } from "chai";
import chaiExclude from "chai-exclude";
use(chaiExclude);

import { parse } from "../lib/parser";
import { Interpreter } from "../lib/index";
import * as base from "../lib/rules/base";
import * as text from "../lib/rules/text";
import * as html from "../lib/rules/html";
import * as tokens from "../lib/rules/tokens";
import fs from "fs";
import path from "path";

describe("parse", () => {
  let interpreter;
  beforeEach(() => {
    interpreter = new Interpreter([base, tokens]);
  });

  it("should tokenize a document", () => {
    const sup = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world.sup"),
      "utf8",
    );
    const json = fs
      .readFileSync(path.join(__dirname, "./fixtures/hello-world.json"))
      .toString();
    expect(parse(sup).tokens)
      .excludingEvery(["position", "outputs"])
      .to.deep.equal(JSON.parse(json));
  });

  it("should group an h1 tag", () => {
    const sup = "\\h1 Hello\nWorld";
    const actual = [
      {
        groups: [
          {
            contents: [
              {
                text: " Hello",
                type: "text",
              },
            ],
            implicit: true,
            rawContents: " Hello",
            text: " Hello",
            type: "group",
          },
        ],
        name: "h1",
        text: "\\h1",
        type: "tag",
      },
      {
        newline: true,
        text: "\n",
        type: "text",
      },
      {
        text: "World",
        type: "text",
      },
    ];
    expect(interpreter.interpret(sup).tokens)
      .excludingEvery(["position", "outputs"])
      .to.deep.equal(actual);
  });

  it("should group tags", () => {
    const sup = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world.sup"),
      "utf8",
    );
    const json = fs
      .readFileSync(path.join(__dirname, "./fixtures/hello-world-grouped.json"))
      .toString();
    expect(interpreter.interpret(sup).tokens)
      .excludingEvery(["position", "outputs"])
      .to.deep.equal(JSON.parse(json));
  });

  it("should group nested lists", () => {
    const sup = fs.readFileSync(
      path.join(__dirname, "./fixtures/lists.sup"),
      "utf8",
    );
    const json = fs
      .readFileSync(
        path.join(__dirname, "./fixtures/lists-grouped.json"),
        "utf8",
      )
      .toString();
    expect(interpreter.interpret(sup).tokens)
      .excludingEvery(["position", "outputs"])
      .to.deep.equal(JSON.parse(json));
  });

  it("should parse the README without throwing", () => {
    const sup = fs.readFileSync(path.join(__dirname, "../README.sup"), "utf8");
    expect(() => parse(sup)).to.not.throw();
  });

  it("should produce text from hello-world", () => {
    interpreter.extend(text);
    const actual = fs
      .readFileSync(path.join(__dirname, "./fixtures/hello-world.txt"), "utf8")
      .toString();
    const sup = fs
      .readFileSync(path.join(__dirname, "./fixtures/hello-world.sup"), "utf8")
      .toString();
    expect(interpreter.interpret(sup).text).to.deep.equal(actual);
  });

  it("should produce html from hello-world", () => {
    interpreter.extend(html);
    const actual = fs
      .readFileSync(path.join(__dirname, "./fixtures/hello-world.html"), "utf8")
      .toString()
      .replace(/\n$/, "");
    const sup = fs
      .readFileSync(path.join(__dirname, "./fixtures/hello-world.sup"), "utf8")
      .toString();
    expect(interpreter.interpret(sup).html).to.deep.equal(actual);
  });

  it("should produce html", () => {
    interpreter.extend(html);
    expect(interpreter.interpret("poop\npoop").html).to.equal(
      "<p>poop</p><p>poop</p>",
    );

    const bold = "this is \\b{some} text\nthis is some other text";
    expect(interpreter.interpret(bold).html).to.equal(
      "<p>this is <strong>some</strong> text</p><p>this is some other text</p>",
    );

    expect(interpreter.interpret("a \\b{b} \\i{c} d").html).to.equal(
      "<p>a <strong>b</strong> <em>c</em> d</p>",
    );

    const links = fs
      .readFileSync(path.join(__dirname, "./fixtures/links.sup"), "utf8")
      .toString();
    expect(interpreter.interpret(links).html).to.equal(
      '<p>Visit <a href="http://google.com">Google</a> to start surfing the world wide web.</p><p>Or not (<a href="http://google.com">http://google.com</a>).</p>',
    );

    const blockquote = fs
      .readFileSync(path.join(__dirname, "./fixtures/blockquote.sup"), "utf8")
      .toString();
    expect(interpreter.interpret(blockquote).html).to.equal(
      "<blockquote><p>This is a very <strong>important</strong> quote.</p><h2>This is a second line.</h2></blockquote>",
    );

    expect(interpreter.interpret("bad \\h1{edge case!} bad").html).to.equal(
      "<p>bad edge case! bad</p>",
    );

    const lists = fs
      .readFileSync(path.join(__dirname, "./fixtures/lists.sup"), "utf8")
      .toString();
    expect(interpreter.interpret(lists).html).to.equal(
      "<ol><li><p>Item 1</p></li><li><p>Item 2</p></li><li><p>Item 3</p><ul><li><p>Sub-item 1</p></li><li><p>Sub-item 2</p></li></ul></li><li><p>Item 4</p><p>Item 4 continues</p></li></ol>",
    );

    const code = "aaa \\code|bbb| ccc";
    expect(interpreter.interpret(code).html).to.equal(
      "<p>aaa <code>bbb</code> ccc</p>",
    );

    expect(interpreter.interpret("\\h1\\h2 A header").html).to.equal(
      "<h1>A header</h1>",
    );

    // TODO: collapse whitespace?
    expect(interpreter.interpret("a \\h1 b").html).to.equal("<p>a  b</p>");

    expect(
      interpreter.interpret(
        "\\codeblock{javascript}|\n   console.log('hi')\n\n   |",
      ).html,
    ).to.equal(
      "<pre><code class=\"language-javascript\">console.log('hi')\n</code></pre>",
    );
  });
});
