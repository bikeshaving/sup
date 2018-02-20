import assert from 'assert'
import { parse, splitAtNewline, splitBeforeTag, Interpreter } from '../src/index.js'
import fs from 'fs'
import path from 'path'

describe('parse', () => {
  it('should parse', () => {
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' })
    const json = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.json'))
    assert.deepEqual(parse(sup), JSON.parse(json))
  })

  it('should split at newlines', () => {
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' })
    const parsed = parse(sup)
    const [line, rest] = splitAtNewline(parsed)
    assert.equal(line.length, 2)
    assert.equal(rest.length, 7)
  })

  it('should split before tags', () => {
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' })
    const parsed = parse(sup)
    const [before, after] = splitBeforeTag(parsed, 'end')
    assert.equal(before.length, 7)
    assert.equal(after.length, 2)
  })

  it('should group tags', () => {
    const interpreter = new Interpreter()
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' })
    const json = fs.readFileSync(path.join(__dirname, './fixtures/hello-world-grouped.json'))
    const grouped = interpreter.groupParsed(parse(sup))
    assert.deepEqual(grouped, JSON.parse(json))
  })

  it('should parse a complex document', () => {
    const sup = fs.readFileSync(path.join(__dirname, '../sup.sup'), { encoding: 'utf8' })
    assert.doesNotThrow(() => {
      parse(sup)
    })
  })
})
