import chevrotain from 'chevrotain'
// ----------------- Lexer -----------------
const createToken = chevrotain.createToken

const RegularText = createToken({name: 'RegularText', pattern: /[^\\{}\n]+\n?/, line_breaks: true})
const Tag = createToken({name: 'Tag', pattern: /\\(\w+)/})
const LeftCurly = createToken({name: 'LeftCurly', pattern: /{/})
const RightCurly = createToken({name: 'RightCurly', pattern: /}/})
const tokens = [RegularText, Tag, LeftCurly, RightCurly]

const doc = `This is some \\b{bold} text`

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

const lexResult = Lexer.tokenize(doc)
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
          {ALT:() => { this.CONSUME(RegularText) }},
          {ALT:() => { this.SUBRULE(this.tagGroup)}},
        ])
      })
    })
    
    this.RULE('tagGroup', () => {
      this.CONSUME(Tag)
      this.MANY(() => { this.SUBRULE(this.group) })
    })
    
    this.RULE('group', () => {
      this.CONSUME(LeftCurly)
      this.SUBRULE(this.document)
      this.CONSUME(RightCurly)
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
