import assert from 'assert'
import { parse, splitAtNewline, splitBeforeTag, Interpreter } from '../src/index.js'
import fs from 'fs'
import path from 'path'

describe('parse', () => {
  it('should parse', () => {
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' })
    const json = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.json'))
    assert.deepEqual(JSON.parse(json), parse(sup))
  })

  it('should split at newlines', () => {
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' })
    const parsed = parse(sup)
    const [line, rest] = splitAtNewline(parsed)
    assert.equal(2, line.length)
    assert.equal(7, rest.length)
  })

  it('should split before tags', () => {
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' })
    const parsed = parse(sup)
    const [before, after] = splitBeforeTag(parsed, 'end')
    assert.equal(7, before.length)
    assert.equal(2, after.length)
  })

  it('should group tags', () => {
    const interpreter = new Interpreter()
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' })
    const json = fs.readFileSync(path.join(__dirname, './fixtures/hello-world-grouped.json'))
    const grouped = interpreter.group(parse(sup))
    assert.deepEqual(JSON.parse(json), grouped)
  })

  it('should parse the README without throwing', () => {
    const sup = fs.readFileSync(path.join(__dirname, '../README.sup'), { encoding: 'utf8' })
    assert.doesNotThrow(() => {
      parse(sup)
    })
  })
})
