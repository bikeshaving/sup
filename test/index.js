/* eslint-env mocha */
import fs from "fs";
import path from "path";
import { use, expect } from "chai";
import chaiExclude from "chai-exclude";
use(chaiExclude);
import { parse } from "../lib/parser";
import { Interpreter } from "../lib/index";
import * as baseExt from "../lib/rules/base";
import * as tokensExt from "../lib/rules/tokens";
import * as textExt from "../lib/rules/text";
import * as htmlExt from "../lib/rules/html";

function createFixtureTests(dirname, rootDirname) {
  rootDirname = rootDirname || dirname;
  const fixtures = fs.readdirSync(dirname);
  for (const fixture of fixtures) {
    const childDirname = path.join(dirname, fixture);
    if (fs.lstatSync(childDirname).isDirectory()) {
      createFixtureTests(childDirname, rootDirname);
    }
    const inputPath = path.join(childDirname, "input.sup");
    let input;
    try {
      input = fs.readFileSync(path.join(childDirname, "input.sup"), "utf8");
    } catch (err) {
      continue;
    }

    describe(path.relative(rootDirname, childDirname), () => {
      let tokens;
      try {
        tokens = fs.readFileSync(
          path.join(childDirname, "tokens.json"),
          "utf8",
        );
        tokens = JSON.parse(tokens);
      } catch (err) {
        tokens = null;
      }
      if (tokens) {
        it("tokens.json", () => {
          expect(parse(input).tokens)
            .excludingEvery(["position", "outputs"])
            .to.deep.equal(tokens);
        });
      }

      const interpreter = new Interpreter([
        baseExt,
        tokensExt,
        textExt,
        htmlExt,
      ]);

      let groups;
      try {
        groups = fs.readFileSync(
          path.join(childDirname, "groups.json"),
          "utf8",
        );
        groups = JSON.parse(groups);
      } catch (err) {
        groups = null;
      }
      if (groups) {
        it("groups.json", () => {
          expect(interpreter.interpret(input).tokens)
            .excludingEvery(["position", "outputs"])
            .to.deep.equal(groups);
        });
      }

      let text;
      try {
        text = fs.readFileSync(path.join(childDirname, "output.txt"), "utf8");
      } catch (err) {
        // comment so eslint doesn’t yell at me.
      }
      if (text) {
        it("output.txt", () => {
          expect(interpreter.interpret(input).text).to.equal(text);
        });
      }

      let html;
      try {
        html = fs.readFileSync(path.join(childDirname, "output.html"), "utf8");
        html = html.replace(/\n$/, "");
      } catch (err) {
        // comment so eslint doesn’t yell at me.
      }
      if (html) {
        it("output.html", () => {
          expect(interpreter.interpret(input).html).to.equal(html);
        });
      }
    });
  }
}

describe("sup", () => {
  it("should parse the README without throwing", () => {
    const sup = fs.readFileSync(path.join(__dirname, "../README.sup"), "utf8");
    expect(() => parse(sup)).to.not.throw();
  });
  describe("fixtures", () => {
    createFixtureTests(path.join(__dirname, "fixtures"));
  });
});
