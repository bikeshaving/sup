import assert from 'assert'
import { parse, consumeUntilLineBreak, consumeUntilTag } from '../src/index.js'
import fs from 'fs'
import path from 'path'

describe('parse', () => {
  it('should parse', () => {
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' })
    const json = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.json'))
    assert.deepEqual(parse(sup), JSON.parse(json))
  })

  it('should consume lines', () => {
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' })
    const parsed = parse(sup)
    const [line, rest] = consumeUntilLineBreak(parsed)
    assert.equal(line.length, 2)
    assert.equal(rest.length, 7)
  })

  it('should consume until tags', () => {
    const sup = fs.readFileSync(path.join(__dirname, './fixtures/hello-world.sup'), { encoding: 'utf8' })
    const parsed = parse(sup)
    const [before, after] = consumeUntilTag(parsed, 'end')
    assert.equal(before.length, 7)
    assert.equal(after.length, 2)
  })

  it('should parse a complex document', () => {
    const sup = fs.readFileSync(path.join(__dirname, '../../sup.sup'), { encoding: 'utf8' })
    assert.doesNotThrow(() => {
      parse(sup)
    })
  })
})
