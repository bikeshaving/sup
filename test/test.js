/* eslint-env mocha */

import { use, assert } from 'chai';
import chaiExclude from 'chai-exclude';
use(chaiExclude);

import { parse, Interpreter } from '../src/index.js';
import fs from 'fs';
import path from 'path';

describe('parse', () => {
  it('should tokenize a document', () => {
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' });
    const json = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.json'));
    assert.deepEqualExcludingEvery(JSON.parse(json), parse(sup), ['position']);
  });

  it('should group tags', () => {
    const interpreter = new Interpreter();
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' });
    const json = fs.readFileSync(path.join(__dirname, './fixtures/hello-world-grouped.json'));
    assert.deepEqualExcludingEvery(JSON.parse(json), interpreter.group(parse(sup)), ['position']);
  });

  it('should parse the README without throwing', () => {
    const sup = fs.readFileSync(path.join(__dirname, '../README.sup'), { encoding: 'utf8' });
    assert.doesNotThrow(() => {
      parse(sup);
    });
  });

  it('should produce text', () => {
    const interpreter = new Interpreter();
    const text = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.txt'), { encoding: 'utf8' });
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' });
    assert.equal(text, interpreter.text(interpreter.group(parse(sup))));
  });

  it('should produce html', () => {
    const interpreter = new Interpreter();
    // fs.writeFileSync(path.join(__dirname, './poop.json'), JSON.stringify(
    //   interpreter.group(parse(sup)), null, 2
    // ));
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' });
    console.log(interpreter.html(interpreter.group(parse(sup))));
    // const sup1 = 'this is \\b{some} text\nthis is some other text\n';
    // console.log(interpreter.html(interpreter.group(parse(sup1))));
    // const sup2 = fs.readFileSync(path.join(__dirname, './fixtures/lists.sup'), { encoding: 'utf8' });
    // console.log(interpreter.html(interpreter.group(parse(sup2))));
    const sup3 = fs.readFileSync(path.join(__dirname, './fixtures/links.sup'), { encoding: 'utf8' });
    console.log(interpreter.html(interpreter.group(parse(sup3))));
  });
});
