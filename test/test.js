/* eslint-env mocha */
import { use, assert } from "chai";
import chaiExclude from "chai-exclude";
use(chaiExclude);

import { parse } from "../src/parser.js";
import { Interpreter, parseHtml } from "../src/index.js";
import fs from "fs";
import path from "path";

describe("parse", () => {
  it("should tokenize a document", () => {
    const sup = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world.sup"),
      "utf8"
    );
    const json = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world.json")
    );
    assert.deepEqualExcludingEvery(JSON.parse(json), parse(sup), ["position"]);
  });

  it("should group tags", () => {
    const interpreter = new Interpreter();
    const sup = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world.sup"),
      "utf8"
    );
    const json = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world-grouped.json")
    );
    assert.deepEqualExcludingEvery(
      JSON.parse(json),
      interpreter.group(parse(sup)),
      ["position"]
    );
  });

  it("should group nested lists", () => {
    const interpreter = new Interpreter();
    const sup = fs.readFileSync(
      path.join(__dirname, "./fixtures/lists.sup"),
      "utf8"
    );
    const json = fs.readFileSync(
      path.join(__dirname, "./fixtures/lists-grouped.json"),
      "utf8"
    );
    assert.deepEqualExcludingEvery(
      JSON.parse(json),
      interpreter.group(parse(sup)),
      ["position"]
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
      "utf8"
    );
    const sup = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world.sup"),
      "utf8"
    );
    assert.equal(text, interpreter.text(interpreter.group(parse(sup))));
  });

  it("should produce html", () => {
    const interpreter = new Interpreter();

    assert.equal(parseHtml("poop\npoop"), "<p>poop</p><p>poop</p>");

    const helloWorldSup = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world.sup"),
      "utf8"
    );
    const helloWorldHtml = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world.html"),
      "utf8"
    );
    assert.equal(parseHtml(helloWorldSup), helloWorldHtml.replace(/\n$/, ""));

    const bold = "this is \\b{some} text\nthis is some other text";
    assert.equal(
      parseHtml(bold),
      "<p>this is <strong>some</strong> text</p><p>this is some other text</p>"
    );

    const links = fs.readFileSync(
      path.join(__dirname, "./fixtures/links.sup"),
      "utf8"
    );
    assert.equal(
      parseHtml(links),
      '<p>Visit <a href="http://google.com">Google</a> to start surfing the world wide web.</p><p>Or not (<a href="http://google.com">http://google.com</a>).</p>'
    );

    const multilineLinks = fs.readFileSync(
      path.join(__dirname, "./fixtures/multiline-link.sup"),
      "utf8"
    );
    assert.equal(
      parseHtml(multilineLinks),
      '<p><a href="http://google.com">What does this look like?</a></p><p><a href="http://google.com">Why would you ever want a link with newlines in it?</a></p>'
    );

    const blockquote = fs.readFileSync(
      path.join(__dirname, "./fixtures/blockquote.sup"),
      "utf8"
    );
    assert.equal(
      parseHtml(blockquote),
      "<blockquote><p>This is a very <strong>important</strong> quote.</p><h2>This is a second line.</h2></blockquote>"
    );

    assert.equal(
      interpreter.html(
        interpreter.group(parse("aaa\\begin{blockquote}\nbbb\nccc\n\\end\n"))
      ),
      "<p>aaa</p><blockquote><p>bbb</p><p>ccc</p></blockquote>"
    );

    assert.equal(
      parseHtml("bad \\h1{edge case!} bad"),
      "<p>bad</p><h1>edge case!</h1><p>bad</p>"
    );

    const lists = fs.readFileSync(
      path.join(__dirname, "./fixtures/lists.sup"),
      "utf8"
    );
    assert.equal(
      parseHtml(lists),
      "<ol><li><p>Item 1</p></li><li><p>Item 2</p></li><li><p>Item 3</p><ul><li><p>Sub-item 1</p></li><li><p>Sub-item 2</p></li></ul></li><li><p>Item 4</p><p>Item 4 continues</p></li></ol>"
    );

    const superEdgeCase =
      "\\begin{b}aaa\\begin{h1}bbb\\begin{blockquote}ccc\n\\end\\end\\end";
    assert.equal(
      parseHtml(superEdgeCase),
      "<p><strong>aaa</strong></p><h1><strong>bbb</strong></h1><blockquote><h1><strong>ccc</strong></h1></blockquote>"
    );

    const code = "aaa \\code`bbb` ccc";
    assert.equal(parseHtml(code), "<p>aaa <code>bbb</code> ccc</p>");
  });
});
