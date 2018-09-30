/* eslint-env mocha */
import * as fs from "fs";
import * as path from "path";
import { expect } from "chai";
import * as testcheck from "mocha-testcheck";
import { check, gen } from "mocha-testcheck";
testcheck.install();

import { Interpreter, parse } from "../src/index";
import * as baseExt from "../src/rules/base";
import * as errorsExt from "../src/rules/errors";
import * as htmlExt from "../src/rules/html";
import * as elementsExt from "../src/rules/elements";
import * as metadataExt from "../src/rules/metadata";

const metadataTestExt = {
  rules: [
    {
      type: "line",
      name: "title",
    },
    {
      type: "multiline",
      name: "author",
      dataType: "object",
      childRules: [
        {
          type: "line",
          name: "name",
        },
        {
          type: "line",
          name: "email",
        },
      ],
    },
    {
      type: "multiline",
      name: "description",
    },
    {
      type: "multiline",
      name: "tags",
      dataType: "array",
    },
    {
      type: "multiline",
      name: "images",
      dataType: "array",
      childRules: [
        {
          type: "line",
          name: "name",
        },
        {
          type: "line",
          name: "url",
        },
      ],
    },
  ],
};

function checkOrCreateFixture(
  dirname,
  filename,
  expectation,
  rootDirname = dirname,
) {
  const fixtures = fs.readdirSync(dirname);
  for (const fixture of fixtures) {
    const childDirname = path.join(dirname, fixture);
    if (fs.lstatSync(childDirname).isDirectory()) {
      checkOrCreateFixture(childDirname, filename, expectation, rootDirname);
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

describe("sup", () => {
  const sup = fs.readFileSync(path.join(__dirname, "../README.sup"), "utf8");
  it("should parse the README without throwing", () => {
    expect(() => parse(sup)).to.not.throw();
  });

  check.it(
    "two partial parses should produce the same result as a single parse",
    gen.intWithin(0, sup.length - 1),
    (i) => {
      const a = sup.slice(0, i);
      const partial = parse(a, undefined, { partial: true });
      const b = sup.slice(i);
      const result = parse(b, partial);
      const result1 = parse(sup);
      expect(result.root).to.deep.equal(result1.root);
    },
  );

  describe("interpreter", () => {
    describe("fixtures", () => {
      const interpreter = new Interpreter([
        baseExt,
        errorsExt,
        htmlExt,
        elementsExt,
        metadataExt,
        metadataTestExt,
      ]);
      const fixtureDirname = path.join(__dirname, "fixtures");
      checkOrCreateFixture(fixtureDirname, "tokens.json", (input, output) => {
        const output1 = parse(input).root;
        if (output != null) {
          expect(output1).to.deep.equal(JSON.parse(output));
        }
        return JSON.stringify(output1, null, 2) + "\n";
      });

      checkOrCreateFixture(fixtureDirname, "text.txt", (input, output) => {
        const output1 = interpreter.interpret(input).text;
        if (output != null) {
          expect(output1).to.equal(output);
        }
        return output1;
      });

      /*
      checkOrCreateFixture(fixtureDirname, "errors.json", (input, output) => {
        const output1 = interpreter.interpret(input).errors;
        if (output != null) {
          expect(output1).to.deep.equal(JSON.parse(output));
        }
        return JSON.stringify(output1, null, 2) + "\n";
      });
       */

      checkOrCreateFixture(fixtureDirname, "html.html", (input, output) => {
        const output1 = interpreter.interpret(input).html;
        if (output != null) {
          expect(output1).to.equal(output);
        }
        return output1;
      });

      /*
      checkOrCreateFixture(fixtureDirname, "elements.json", (input, output) => {
        const output1 = interpreter.interpret(input).elements;
        if (output != null) {
          expect(output1).to.deep.equal(JSON.parse(output));
        }
        return JSON.stringify(output1, null, 2) + "\n";
      });

      const metadataDirname = path.join(fixtureDirname, "metadata");
      checkOrCreateFixture(
        metadataDirname,
        "metadata.json",
        (input, output) => {
          const output1 = interpreter.interpret(input).metadata;
          if (output != null) {
            expect(output1).to.deep.equal(JSON.parse(output));
          }
          return JSON.stringify(output1, null, 2) + "\n";
        },
        fixtureDirname,
      );
       */
    });
  });
});
