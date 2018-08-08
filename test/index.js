/* eslint-env mocha */
import fs from "fs";
import path from "path";
import { expect } from "chai";
import { Interpreter, parse } from "../lib/index";
import * as baseExt from "../lib/rules/base";
import * as errorsExt from "../lib/rules/errors";
import * as htmlExt from "../lib/rules/html";
import * as elementsExt from "../lib/rules/elements";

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
      input = fs.readFileSync(inputPath, "utf8");
    } catch (err) {
      continue;
    }

    const basePath = path.relative(rootDirname, childDirname);

    it(path.join(basePath, "tokens.json"), () => {
      const tokensPath = path.join(childDirname, "tokens.json");
      let tokens;
      try {
        tokens = fs.readFileSync(tokensPath, "utf8");
      } catch (err) {
        tokens = parse(input).root;
        fs.writeFileSync(tokensPath, JSON.stringify(tokens, null, 2) + "\n");
      }
      tokens = typeof tokens === "string" ? JSON.parse(tokens) : tokens;
      expect(parse(input).root).to.deep.equal(tokens);
    });

    const interpreter = new Interpreter([
      baseExt,
      errorsExt,
      htmlExt,
      elementsExt,
    ]);

    // TODO: dry this up
    it(path.join(basePath, "errors.json"), () => {
      const errorsPath = path.join(childDirname, "errors.json");
      let errors;
      try {
        errors = fs.readFileSync(errorsPath, "utf8");
      } catch (err) {
        errors = interpreter.interpret(input).errors;
        fs.writeFileSync(errorsPath, JSON.stringify(errors, null, 2) + "\n");
      }
      errors = typeof errors === "string" ? JSON.parse(errors) : errors;
      expect(interpreter.interpret(input).errors).to.deep.equal(errors);
    });

    it(path.join(basePath, "text.txt"), () => {
      const textPath = path.join(childDirname, "text.txt");
      let text;
      try {
        text = fs.readFileSync(textPath, "utf8");
      } catch (err) {
        text = interpreter.interpret(input).text;
        fs.writeFileSync(textPath, text);
      }
      expect(interpreter.interpret(input).text).to.equal(text);
    });

    it(path.join(basePath, "html.html"), () => {
      const htmlPath = path.join(childDirname, "html.html");
      let html;
      try {
        html = fs.readFileSync(htmlPath, "utf8");
      } catch (err) {
        html = interpreter.interpret(input).html;
        fs.writeFileSync(htmlPath, html);
      }
      expect(interpreter.interpret(input).html).to.equal(html);
    });

    it(path.join(basePath, "elements.json"), () => {
      const elementsPath = path.join(childDirname, "elements.json");
      let elements;
      try {
        elements = fs.readFileSync(elementsPath, "utf8");
      } catch (err) {
        elements = interpreter.interpret(input).elements;
        fs.writeFileSync(
          elementsPath,
          JSON.stringify(elements, null, 2) + "\n",
        );
      }
      elements = typeof elements === "string" ? JSON.parse(elements) : elements;
      expect(interpreter.interpret(input).elements).to.deep.equal(elements);
    });
  }
}

describe("sup", () => {
  it("should parse the README without throwing", () => {
    const sup = fs.readFileSync(path.join(__dirname, "../README.sup"), "utf8");
    expect(() => parse(sup)).to.not.throw();
  });
  describe("interpreter", () => {
    createFixtureTests(path.join(__dirname, "fixtures"));
  });
});
