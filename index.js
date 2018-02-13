import chevrotain from 'chevrotain'
// ----------------- Lexer -----------------
const createToken = chevrotain.createToken

const RegularText = createToken({name: 'RegularText', pattern: /[^\\{}`\n]+\n?/, line_breaks: true})
const Tag = createToken({name: 'Tag', pattern: /\\\w+/})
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

const tokens = [Fence, FenceContents, LeftCurly, RightCurly, Tag, RegularText]

const Lexer = new chevrotain.Lexer(tokens, {
  // Less position info tracked, reduces verbosity of the playground output.
  positionTracking: "full",
  // Adds tokenClassName property to the output for easier debugging in the playground
  // Do not use this flag in a productive env, as it will hurt performance.
  debug: true
})

// Labels only affect error messages and Diagrams.
LeftCurly.LABEL = "'{'"
RightCurly.LABEL = "'}'"

// ----------------- parser -----------------

class Parser extends chevrotain.Parser {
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
          {ALT: () => { this.SUBRULE(this.group) }},
          {ALT: () => { this.SUBRULE(this.fencedGroup) }},
        ])
      })
    })

    this.RULE('group', () => {
      this.CONSUME(LeftCurly)
      this.SUBRULE(this.document)
      this.CONSUME(RightCurly)
    })

    this.RULE('fencedGroup', () => {
      this.CONSUME1(Fence)
      this.CONSUME2(FenceContents)
      this.CONSUME3(Fence)
    })

    // very important to call this after all the rules have been setup.
    // otherwise the parser may not work correctly as it will lack information
    // derived from the self analysis.
    chevrotain.Parser.performSelfAnalysis(this)
  }
}

function parse(text) {
  const lexResult = Lexer.tokenize(text)
  if (lexResult.errors.length > 0) {
    throw lexResult.errors
  }
  const parser = new Parser([])
  parser.input = lexResult.tokens
  const result = parser.document()
  if (parser.errors.length > 0) {
    throw parser.errors
  }
  return result
}
debugger
