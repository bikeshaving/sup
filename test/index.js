/* eslint-env mocha */
import fs from "fs";
import path from "path";
import { cloneDeepWith } from "lodash";
import { use, expect } from "chai";
import chaiExclude from "chai-exclude";
use(chaiExclude);
import { Interpreter, parse } from "../lib/index";
import * as baseExt from "../lib/rules/base";
import * as tokensExt from "../lib/rules/tokens";
import * as textExt from "../lib/rules/text";
import * as htmlExt from "../lib/rules/html";
import * as dataExt from "../lib/rules/data";

// https://github.com/lodash/lodash/issues/723#issuecomment-194385740
function omitDeep(coll, excludeKeys) {
  return cloneDeepWith(coll, (value) => {
    for (const key of excludeKeys) {
      delete value[key];
    }
  });
}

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

    const basePath = path.relative(rootDirname, childDirname);

    it(path.join(basePath, "tokens.json"), () => {
      const tokensPath = path.join(childDirname, "tokens.json");
      let tokens;
      try {
        tokens = fs.readFileSync(tokensPath, "utf8");
      } catch (err) {
        tokens = omitDeep(parse(input).tokens, ["position", "outputs"]);
        fs.writeFileSync(tokensPath, JSON.stringify(tokens, null, 2) + "\n");
      }
      tokens = typeof tokens === "string" ? JSON.parse(tokens) : tokens;
      expect(parse(input).tokens)
        .excludingEvery(["position", "outputs"])
        .to.deep.equal(tokens);
    });

    const interpreter = new Interpreter([
      baseExt,
      tokensExt,
      textExt,
      htmlExt,
      dataExt,
    ]);

    // TODO: dry this up

    it(path.join(basePath, "groups.json"), () => {
      const groupsPath = path.join(childDirname, "groups.json");
      let groups;
      try {
        groups = fs.readFileSync(groupsPath, "utf8");
      } catch (err) {
        groups = omitDeep(interpreter.interpret(input).tokens, [
          "position",
          "outputs",
        ]);
        fs.writeFileSync(groupsPath, JSON.stringify(groups, null, 2) + "\n");
      }
      groups = typeof groups === "string" ? JSON.parse(groups) : groups;
      expect(interpreter.interpret(input).tokens)
        .excludingEvery(["position", "outputs"])
        .to.deep.equal(groups);
    });

    it(path.join(basePath, "output.txt"), () => {
      const textPath = path.join(childDirname, "output.txt");
      let text;
      try {
        text = fs.readFileSync(path.join(childDirname, "output.txt"), "utf8");
      } catch (err) {
        text = interpreter.interpret(input).text;
        fs.writeFileSync(textPath, text);
      }
      expect(interpreter.interpret(input).text).to.equal(text);
    });

    it(path.join(basePath, "output.html"), () => {
      const htmlPath = path.join(childDirname, "output.html");
      let html;
      try {
        html = fs.readFileSync(htmlPath, "utf8");
        html = html.replace(/\n$/, "");
      } catch (err) {
        html = interpreter.interpret(input).html;
        fs.writeFileSync(htmlPath, html);
      }
      expect(interpreter.interpret(input).html).to.equal(html);
    });

    it(path.join(basePath, "output.json"), () => {
      const dataPath = path.join(childDirname, "output.json");
      let data;
      try {
        data = fs.readFileSync(dataPath, "utf8");
      } catch (err) {
        data = interpreter.interpret(input).data;
        fs.writeFileSync(dataPath, JSON.stringify(data, null, 2) + "\n");
      }
      data = typeof data === "string" ? JSON.parse(data) : data;
      expect(interpreter.interpret(input).data).to.deep.equal(data);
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
