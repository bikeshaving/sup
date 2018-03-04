import { use, assert } from 'chai'
import chaiExclude from 'chai-exclude'
use(chaiExclude)

import { parse, splitAtNewline, splitBeforeTag, Interpreter } from '../src/index.js'
import fs from 'fs'
import path from 'path'

describe('parse', () => {
  it('should tokenize a document', () => {
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' })
    const json = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.json'))
    assert.deepEqualExcludingEvery(JSON.parse(json), parse(sup), ['position'])
  })

  it('should split at newlines', () => {
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' })
    const parsed = parse(sup)
    const [line, rest] = splitAtNewline(parsed)
    assert.equal(2, line.length)
    assert.equal(10, rest.length)
  })

  it('should split before tags', () => {
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' })
    const parsed = parse(sup)
    const [before, after] = splitBeforeTag(parsed, 'end')
    assert.equal(9, before.length)
    assert.equal(3, after.length)
  })

  it('should group tags', () => {
    const interpreter = new Interpreter()
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' })
    const json = fs.readFileSync(path.join(__dirname, './fixtures/hello-world-grouped.json'))
    const grouped = interpreter.group(parse(sup))
    assert.deepEqualExcludingEvery(JSON.parse(json), interpreter.group(parse(sup)), ['position'])
  })

  it('should parse the README without throwing', () => {
    const sup = fs.readFileSync(path.join(__dirname, '../README.sup'), { encoding: 'utf8' })
    assert.doesNotThrow(() => {
      parse(sup)
    })
  })

  it('should produce text', () => {
    const interpreter = new Interpreter()
    const text = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.txt'), { encoding: 'utf8' })
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' })
    assert.equal(text, interpreter.text(interpreter.group(parse(sup))))
  })
})
