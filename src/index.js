import { createToken, Lexer, Parser } from 'chevrotain'

const RegularText = createToken({name: 'RegularText', pattern: /(\n|[^\\{}`\n]+\n?)/, line_breaks: true})
const Tag = createToken({name: 'Tag', pattern: /\\([\s\\{}`]|[^\s\\{}`]+)/})
const LeftCurly = createToken({name: 'LeftCurly', pattern: /{/})
const RightCurly = createToken({name: 'RightCurly', pattern: /}/})

let prevFence = null
function matchFence(text, startOffset) {
  let fence = ''
  let offset = startOffset
  while (text[offset] === '`' && (prevFence == null || fence.length < prevFence.length)) {
    fence += text[offset]
    offset += 1
  }
  if (fence === '') {
    return null
  }
  prevFence = prevFence == null ? fence : null
  return [fence]
}

function matchFencedContents(text, startOffset) {
  let combo = 0
  let offset = startOffset
  let contents = ''
  while (text[offset] != null && prevFence != null && combo < prevFence.length) {
    if (text[offset] === '`') {
      combo += 1
    } else {
      combo = 0
    }
    contents += text[offset]
    offset += 1
  }
  contents = contents.replace(/`*$/, '')
  if (contents === '') {
    return null
  }
  return [contents]
}

const Fence = createToken({name: 'Fence', pattern: { exec: matchFence }, line_breaks: true})
const FenceContents = createToken({name: 'FenceContents', pattern: { exec: matchFencedContents }, line_breaks: true})

LeftCurly.LABEL = "'{'"
RightCurly.LABEL = "'}'"
Fence.LABEL = "'`'"

const tokens = [FenceContents, Tag, LeftCurly, RightCurly, Fence, RegularText]

const SupLexer = new Lexer(tokens, {
  // Less position info tracked, reduces verbosity of the playground output.
  positionTracking: "full",
  // Adds tokenClassName property to the output for easier debugging in the playground
  // Do not use this flag in a productive env, as it will hurt performance.
  debug: true
})


class SupParser extends Parser {
  constructor(input) {
    super(input, tokens, {
      recoveryEnabled: true,
      // This will automatically create a Concrete Syntax Tree
      // You can inspect this structure in the output window.
      outputCst: true,
    })

    this.RULE('document', () => {
      this.MANY(() => {
        this.OR([
          {ALT: () => { this.CONSUME(RegularText) }},
          {ALT: () => { this.SUBRULE(this.tag)}},
        ])
      })
    })

    this.RULE('tag', () => {
      this.CONSUME(Tag)
      this.MANY(() => {
        this.OR([
          {ALT: () => { this.SUBRULE(this.curlyGroup) }},
          {ALT: () => { this.SUBRULE(this.backtickGroup) }},
        ])
      })
    })

    this.RULE('curlyGroup', () => {
      this.CONSUME(LeftCurly)
      this.SUBRULE(this.document)
      this.CONSUME(RightCurly)
    })

    this.RULE('backtickGroup', () => {
      this.CONSUME(Fence)
      this.CONSUME(FenceContents)
      this.CONSUME2(Fence)
    })

    Parser.performSelfAnalysis(this)
  }
}

const parser = new SupParser([], {outputCst: true})
const BaseSupVisitor = parser.getBaseCstVisitorConstructor()

class JSONSupVisitor extends BaseSupVisitor {
  constructor() {
    super()
    this.validateVisitor()
  }

  nodeCompare(a,b) {
    return a.position.start.offset - b.position.start.offset
  }

  document(ctx) {
    const texts = ctx.RegularText.map(t => {
      return {
        type: 'text',
        text: t.image,
        position: {
          start: {
            offset: t.startOffset,
            line: t.startLine,
            col: t.startColumn,
          },
          end: {
            offset: t.endOffset,
            line: t.endLine,
            col: t.endColumn,
          },
        },
      }
    })
    const tags = ctx.tag.map(t => this.visit(t))
    const doc = texts.concat(tags).sort(this.nodeCompare)

    return doc
  }

  tag(ctx) {
    const tagName = ctx.Tag[0]
    const name = tagName.image.slice(1)
    const start = {
      offset: tagName.startOffset,
      line: tagName.startLine,
      col: tagName.startColumn,
    }
    const end = {
      offset: tagName.endOffset,
      line: tagName.endLine,
      col: tagName.endColumn,
    }
    const curlyGroups = ctx.curlyGroup.map(t => this.visit(t))
    const backtickGroups = ctx.backtickGroup.map(t => this.visit(t))
    const groups = curlyGroups.concat(backtickGroups).sort(this.nodeCompare)
    return {
      type: 'tag',
      name,
      groups,
      position: { start, end },
    }
  }

  curlyGroup(ctx) {
    const leftCurly = ctx.LeftCurly[0]
    const rightCurly = ctx.RightCurly[0]
    return {
      type: 'group',
      contents: this.visit(ctx.document),
      position: {
        start: {
          offset: leftCurly.startOffset,
          line: leftCurly.startLine,
          col: leftCurly.startColumn,
        },
        end: {
          offset: rightCurly.endOffset,
          line: rightCurly.endLine,
          col: rightCurly.endColumn,
        },
      },
    }
  }

  backtickGroup(ctx) {
    let leftFence = ctx.Fence[0]
    let rightFence = ctx.Fence[1]
    const fenceContents = ctx.FenceContents[0]
    // do I need this?
    if (rightFence.startOffset < leftFence.startOffset) {
      [leftFence, rightFence] = [rightFence, leftFence]
    }
    return {
      type: 'group',
      contents: [
        {
          type: 'text',
          text: fenceContents.image,
          position: {
            start: {
              offset: fenceContents.startOffset,
              line: fenceContents.startLine,
              col: fenceContents.startColumn,
            },
            end: {
              offset: fenceContents.endOffset,
              line: fenceContents.endLine,
              col: fenceContents.endColumn,
            },
          },
        },
      ],
      position: {
        start: {
          offset: leftFence.startOffset,
          line: leftFence.startLine,
          col: leftFence.startColumn,
        },
        end: {
          offset: rightFence.endOffset,
          line: rightFence.endLine,
          col: rightFence.endColumn,
        },
      },
    }
  }
}

const visitor = new JSONSupVisitor()

export function parse(text) {
  const lexResult = SupLexer.tokenize(text)
  if (lexResult.errors.length > 0) {
    throw lexResult.errors
  }
  parser.input = lexResult.tokens
  const result = parser.document()
  if (parser.errors.length > 0) {
    throw parser.errors
  }
  return visitor.visit(result)
}

export function splitAtNewline(parsed) {
  const index = parsed.findIndex(p => p.type === 'text' && p.text[p.text.length - 1] === '\n')
  if (index === -1) {
    return [parsed, []]
  }
  return [parsed.slice(0, index + 1), parsed.slice(index + 1)]
}

export function splitBeforeTag(parsed, tagName) {
  const index = parsed.findIndex(p => p.type === 'tag' && p.name === tagName)
  if (index === -1) {
    return [parsed, []]
  }
  return [parsed.slice(0, index), parsed.slice(index)]
}

function makeGroup(contents) {
  const start = contents[0].position.start
  const end = contents[contents.length - 1].position.end
  return {
    type: 'group',
    contents,
    position: { start, end },
  }
}

function groupBegin(groups, rest) {
  let additionalGroups = []
  if (groups.length === 0) {
    let contents 
    [contents, rest] = splitAtNewline(rest)
    additionalGroups.push(makeGroup(contents))
  }
  let [contents, rest1] = splitBeforeTag(rest, 'end')
  additionalGroups.push(makeGroup(contents))
  return [groups.concat(additionalGroups), rest1]
}

export class Interpreter {
  static defaultRule = {
    group(groups, rest) {
      return [groups, rest]
      // let contents
      // if (groups.length === 0) {
      //   [contents, rest] = splitAtNewline(rest)
      //   return [[makeGroup(contents)], rest]
      // }
      // return [groups, rest]
    }
  }


  constructor() {
    this.rules = {
      begin: {
        group: groupBegin,
      },
    }
    this.defaultRule = this.constructor.defaultRule
  }

  groupParsed(parsed) {
    const grouped = []
    while (parsed.length > 0) {
      let current = parsed[0]
      parsed = parsed.slice(1)
      switch (current.type) {
        case 'text':
          break
        case 'tag':
          const rule = this.rules[current.name] || this.defaultRule
          let additionalGroups
          ;[additionalGroups, parsed] = rule.group(current.groups, parsed)
          current = { ...current, groups: current.groups.concat(additionalGroups) }
          break
        default:
          throw new Error(`Unexpected parse type ${current.type}`)
      }
      grouped.push(current)
    }
    return grouped
  }
}

debugger
