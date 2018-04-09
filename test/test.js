/* eslint-env mocha */
import { use, assert } from "chai";
import chaiExclude from "chai-exclude";
use(chaiExclude);

import { parse, Interpreter } from "../src/index.js";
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
    assert.equal(
      interpreter.html(interpreter.group(parse("poop\npoop"))),
      "<p>poop</p><p>poop</p>"
    );
    const sup = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world.sup"),
      "utf8"
    );
    const html = fs.readFileSync(
      path.join(__dirname, "./fixtures/hello-world.html"),
      "utf8"
    );
    assert.equal(
      interpreter.html(interpreter.group(parse(sup))),
      html.replace(/\n$/, "")
    );

    const sup1 = "this is \\b{some} text\nthis is some other text";
    assert.equal(
      interpreter.html(interpreter.group(parse(sup1))),
      "<p>this is <strong>some</strong> text</p><p>this is some other text</p>"
    );

    const sup2 = fs.readFileSync(
      path.join(__dirname, "./fixtures/links.sup"),
      "utf8"
    );
    assert.equal(
      interpreter.html(interpreter.group(parse(sup2))),
      '<p>Visit <a href="http://google.com">Google</a> to start surfing the world wide web.</p><p>Or not (<a href="http://google.com">http://google.com</a>).</p>'
    );
    const sup3 = fs.readFileSync(
      path.join(__dirname, "./fixtures/multiline-link.sup"),
      "utf8"
    );
    assert.equal(
      interpreter.html(interpreter.group(parse(sup3))),
      '<p><a href="http://google.com">What does this look like?</a></p><p><a href="http://google.com">Why would you ever want a link with newlines in it?</a></p>'
    );
    const blockquote = fs.readFileSync(
      path.join(__dirname, "./fixtures/blockquote.sup"),
      "utf8"
    );
    assert.equal(
      interpreter.html(interpreter.group(parse(blockquote))),
      "<blockquote><p>This is a very <strong>important</strong> quote.</p><h2>This is a second line.</h2></blockquote>"
    );
    assert.equal(
      interpreter.html(
        interpreter.group(parse("aaa\\begin{blockquote}\nbbb\nccc\n\\end\n"))
      ),
      "<p>aaa</p><blockquote><p>bbb</p><p>ccc</p></blockquote>"
    );
    assert.equal(
      interpreter.html(interpreter.group(parse("bad \\h1{edge case!} bad"))),
      "<p>bad</p><h1>edge case!</h1><p>bad</p>"
    );
    const lists = fs.readFileSync(
      path.join(__dirname, "./fixtures/lists.sup"),
      "utf8"
    );
    assert.equal(
      interpreter.html(interpreter.group(parse(lists))),
      "<ol><li><p>Item 1</p></li><li><p>Item 2</p></li><li><p>Item 3</p><ul><li><p>Sub-item 1</p></li><li><p>Sub-item 2</p></li></ul></li><li><p>Item 4</p><p>Item 4 continues</p></li></ol>"
    );

    // global.poop = '\\h1 aaa\\begin{b}\nbbb\n\\end\n';
    // console.log(interpreter.html(interpreter.group(parse(poop))));
  });
});
