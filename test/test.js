/* eslint-env mocha */
import { use, assert } from "chai";
import chaiExclude from "chai-exclude";
use(chaiExclude);

import { parse } from "../src/parser.js";
import { Interpreter } from "../src/index.js";
import fs from "fs";
import path from "path";

describe("parse", () => {
  it("should tokenize a document", () => {
    const sup = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world.sup"),
      "utf8",
    );
    const json = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world.json"),
    );
    assert.deepEqualExcludingEvery(JSON.parse(json), parse(sup), ["position"]);
  });

  it("should group tags", () => {
    const interpreter = new Interpreter();
    const sup = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world.sup"),
      "utf8",
    );
    const json = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world-grouped.json"),
    );
    assert.deepEqualExcludingEvery(
      JSON.parse(json),
      interpreter.group(parse(sup)),
      ["position"],
    );
  });

  it("should group nested lists", () => {
    const interpreter = new Interpreter();
    const sup = fs.readFileSync(
      path.join(__dirname, "./fixtures/lists.sup"),
      "utf8",
    );
    const json = fs.readFileSync(
      path.join(__dirname, "./fixtures/lists-grouped.json"),
      "utf8",
    );
    assert.deepEqualExcludingEvery(
      JSON.parse(json),
      interpreter.group(parse(sup)),
      ["position"],
    );
  });

  it("should parse the README without throwing", () => {
    const sup = fs.readFileSync(path.join(__dirname, "../README.sup"), "utf8");
    assert.doesNotThrow(() => {
      parse(sup);
    });
  });

  it("should produce text", () => {
    const interpreter = new Interpreter();
    const text = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world.txt"),
      "utf8",
    );
    const sup = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world.sup"),
      "utf8",
    );
    assert.equal(text, interpreter.interpretText(sup).text);
  });

  it("should produce html", () => {
    const interpreter = new Interpreter();
    assert.equal(
      interpreter.interpretText("poop\npoop").html,
      "<p>poop</p><p>poop</p>",
    );

    const helloWorldSup = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world.sup"),
      "utf8",
    );
    const helloWorldHtml = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world.html"),
      "utf8",
    );
    assert.equal(
      interpreter.interpretText(helloWorldSup).html,
      helloWorldHtml.replace(/\n$/, ""),
    );

    const bold = "this is \\b{some} text\nthis is some other text";
    assert.equal(
      interpreter.interpretText(bold).html,
      "<p>this is <strong>some</strong> text</p><p>this is some other text</p>",
    );

    const links = fs.readFileSync(
      path.join(__dirname, "./fixtures/links.sup"),
      "utf8",
    );
    assert.equal(
      interpreter.interpretText(links).html,
      '<p>Visit <a href="http://google.com">Google</a> to start surfing the world wide web.</p><p>Or not (<a href="http://google.com">http://google.com</a>).</p>',
    );

    const blockquote = fs.readFileSync(
      path.join(__dirname, "./fixtures/blockquote.sup"),
      "utf8",
    );
    assert.equal(
      interpreter.interpretText(blockquote).html,
      "<blockquote><p>This is a very <strong>important</strong> quote.</p><h2>This is a second line.</h2></blockquote>",
    );

    assert.equal(
      interpreter.interpretText("bad \\h1{edge case!} bad").html,
      "<p>bad edge case! bad</p>",
    );

    const lists = fs.readFileSync(
      path.join(__dirname, "./fixtures/lists.sup"),
      "utf8",
    );
    assert.equal(
      interpreter.interpretText(lists).html,
      "<ol><li><p>Item 1</p></li><li><p>Item 2</p></li><li><p>Item 3</p><ul><li><p>Sub-item 1</p></li><li><p>Sub-item 2</p></li></ul></li><li><p>Item 4</p><p>Item 4 continues</p></li></ol>",
    );

    const code = "aaa \\code`bbb` ccc";
    assert.equal(
      interpreter.interpretText(code).html,
      "<p>aaa <code>bbb</code> ccc</p>",
    );

    assert.equal(
      interpreter.interpretText("\\h1\\h2 A header").html,
      "<h1>A header</h1>",
    );

    // TODO: collapse whitespace?
    assert.equal(interpreter.interpretText("a \\h1 b").html, "<p>a  b</p>");

    assert.equal(
      interpreter.interpretText("\\codeblock`\na  b\n\n   c`").html,
      "<pre><code>a  b\n\n   c</code></pre>",
    );
  });
});
