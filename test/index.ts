/* eslint-env mocha */
import * as fs from "fs";
import * as path from "path";
import { expect } from "chai";
import * as testcheck from "mocha-testcheck";
import { check, gen } from "mocha-testcheck";
testcheck.install();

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
      childRules: [
        {
          name: "name",
        },
        {
          name: "email",
        },
      ],
    },
    { name: "description" },
    {
      name: "tags",
      dataType: "array",
    },
    {
      name: "images",
      dataType: "array",
      childRules: [
        {
          name: "name",
        },
        {
          name: "url",
        },
      ],
    },
  ],
};

function fixture(dirname, filename, expectation, rootDirname = dirname) {
  const fixtures = fs.readdirSync(dirname);
  for (const fix of fixtures) {
    const childDirname = path.join(dirname, fix);
    if (fs.lstatSync(childDirname).isDirectory()) {
      fixture(childDirname, filename, expectation, rootDirname);
    }
    const inputPath = path.join(childDirname, "input.sup");
    let input;
    try {
      input = fs.readFileSync(inputPath, "utf8");
    } catch (err) {
      continue;
    }

    const basePath = path.relative(rootDirname, childDirname);
    it(path.join(basePath, filename), () => {
      const filePath = path.join(childDirname, filename);
      let output;
      try {
        output = fs.readFileSync(filePath, "utf8");
      } catch (err) {
        /* eslint-disable-next-line no-console */
        console.log(`creating ${filePath}`);
      }
      const output1 = expectation(input, output);
      if (output == null) {
        fs.writeFileSync(filePath, output1);
      }
    });
  }
}

const fixtureDirname = path.join(__dirname, "fixtures");
const README = fs.readFileSync(path.join(__dirname, "../README.sup"), "utf8");

describe("lexer", () => {
  check.it(
    "two partial lexes should produce the same result as a single lex",
    gen.intWithin(0, README.length - 1),
    (i) => {
      const tokens = Array.from(new Lexer(README));
      const r1 = README.slice(0, i);
      const r2 = README.slice(i);
      const lexer1 = new Lexer(r1, undefined, { endOfInput: false });
      const tokens1 = Array.from(lexer1);
      const lexer2 = new Lexer(r2, lexer1.state);
      const tokens2 = Array.from(lexer2);
      expect(tokens).to.deep.equal(tokens1.concat(tokens2));
    },
  );

  describe("fixtures", () => {
    fixture(fixtureDirname, "tokens.json", (input, output) => {
      const output1 = Array.from(new Lexer(input));
      if (output != null) {
        expect(output1).to.deep.equal(JSON.parse(output));
      }
      return JSON.stringify(output1, null, 2) + "\n";
    });
  });
});

describe("parser", () => {
  it("should parse the README without throwing", () => {
    expect(() => parse(README)).to.not.throw();
  });

  check.it(
    "two partial parses should produce the same result as a single parse",
    gen.intWithin(0, README.length - 1),
    (i) => {
      const result = parse(README);
      const r1 = README.slice(0, i);
      const partial = parse(r1, undefined, { endOfInput: false });
      const r2 = README.slice(i);
      const result1 = parse(r2, partial);
      expect(result.root).to.deep.equal(result1.root);
    },
  );

  describe("fixtures", () => {
    fixture(fixtureDirname, "cst.json", (input, output) => {
      const output1 = parse(input).root;
      if (output != null) {
        expect(output1).to.deep.equal(JSON.parse(output));
      }
      return JSON.stringify(output1, null, 2) + "\n";
    });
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

  check.it(
    "two partial interpretations should produce the same result as a single interpretation",
    gen.intWithin(0, README.length - 1),
    (i) => {
      const interpreterState = interpreter.interpretPartial(README, undefined, {
        endOfInput: true,
      });
      const r1 = README.slice(0, i);
      const r2 = README.slice(i);
      const interpreterState1 = interpreter.interpretPartial(r1);
      const interpreterState2 = interpreter.interpretPartial(
        r2,
        interpreterState1,
        { endOfInput: true },
      );
      expect(interpreterState).to.deep.equal(interpreterState2);
    },
  );

  describe("fixtures", () => {
    fixture(fixtureDirname, "text.txt", (input, output) => {
      const output1 = interpreter.interpret(input).text;
      if (output != null) {
        expect(output1).to.equal(output);
      }
      return output1;
    });

    fixture(fixtureDirname, "errors.json", (input, output) => {
      const output1 = interpreter.interpret(input).errors;
      if (output != null) {
        expect(output1).to.deep.equal(JSON.parse(output));
      }
      return JSON.stringify(output1, null, 2) + "\n";
    });

    fixture(fixtureDirname, "html.html", (input, output) => {
      const output1 = interpreter.interpret(input).html;
      if (output != null) {
        expect(output1).to.equal(output);
      }
      return output1;
    });

    fixture(fixtureDirname, "elements.json", (input, output) => {
      const output1 = interpreter.interpret(input).elements;
      if (output != null) {
        expect(output1).to.deep.equal(JSON.parse(output));
      }
      return JSON.stringify(output1, null, 2) + "\n";
    });

    // const metadataDirname = path.join(fixtureDirname, "metadata");
    // fixture(
    //   metadataDirname,
    //   "metadata.json",
    //   (input, output) => {
    //     const output1 = interpreter.interpret(input).metadata;
    //     if (output != null) {
    //       expect(output1).to.deep.equal(JSON.parse(output));
    //     }
    //     return JSON.stringify(output1, null, 2) + "\n";
    //   },
    //   fixtureDirname,
    // );
  });
});
