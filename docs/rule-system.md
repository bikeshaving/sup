# Rule system

The contract is [the spec](spec.bs); this documents how the rule/extension system
is built (the engine and `defineRule` live in `src/index.ts`; the standard library
lives in `src/standard.ts`) and how to
write a rule (see [Writing a rule](#writing-a-rule)). It is grounded in prior art
(reStructuredText, LaTeX, Scribble/Pollen, CommonMark, Typst); the one place Sup
diverges is called out below.

The non-negotiable invariant, from the README: **the interpreter hard-codes no
tags and no output types.** Every tag — including `\begin`, `\end`, `\section` —
is an ordinary standard-library rule. The engine refers to no tag by name; the
standard library is one (swappable, translatable) set of rules over a word-free
core.

## Terminology

| term | meaning |
|---|---|
| **tag** | the `\name` an author types — pure surface syntax |
| **rule** | a registered transform bound to a tag name (a standard-library entry) |
| **output** | a named result stream: `text` · `html` · `elements` · `errors` · `metadata` |
| **slot** | a rendering granularity a rule fills in: `literal` · `inline` · `line` · `block` |
| **group** | a body after a tag: brace `{}`, verbatim `\|…\|`, the line tail, or a collected block |
| **verbatim** | a group whose contents are unparsed — a property of the `\|` delimiter, never declared on a rule |

## The render model: a (slot × output) matrix

A rule does not pick a single "position." It fills in **slots** — `literal`,
`inline`, `line`, `block` — **per output**. This is exactly today's
`OutputBuilder`. A rule fills whatever cells it needs and the rest fall back to a
default cascade (`noop ← default ← rule`). Filling the `line` slot is no more
special than filling the `text` output.

The three structural slots are genuinely distinct **levels**, not interchangeable:

- **`inline`** — a span *within* a line. `\b{x}` → `<strong>x</strong>`, embedded
  inside whatever wraps the line. Body comes from a group.
- **`line`** — a *single line's block-level element*, **replacing** the line's
  default `<p>` wrapper. `\h1 text` → `<h1>text</h1>` (no enclosing `<p>`); a plain
  line defaults to `<p>…</p>`. This is the level an inline rule cannot reach.
- **`block`** — a wrapper around a *collection* of lines. `\blockquote …` →
  `<blockquote>…</blockquote>`.

`literal` is the fourth slot: how raw text/error nodes fold (escaping lives here).

### What the `line` slot governs: the lines a rule *owns*

The `line` slot renders the lines a rule owns, and "owns" depends on whether the
rule is a leaf or a container:

- **Leaf** (`h1`): owns its own single line → `<h1>…</h1>`.
- **Container** (`steps`): owns its *plain, untagged* child lines → `<li>…</li>` each.

It is optional, with a `<p>` default. A container that fills only the `block` slot
lets its plain children fall through to `<p>` — that is `blockquote`. A container
that also fills `line` overrides them — that is `steps` (`<li>`). A **named** child
renders via *its own* rule's `line` slot, not the container's:

```
\begin blockquote
This is a very \b{important} quote.
\h2 This is a second line.
\end
→ <blockquote><p>This is a very <strong>important</strong> quote.</p><h2>This is a second line.</h2></blockquote>
```

The plain line gets the container's default `<p>`; the `\h2` child uses h2's own
`line` slot.

### Cross-output composition (the one thing Sup won't give up)

Each slot function reads any output of its groups: `g[0].text`, `g.body.html`,
`g[1].elements`. `\link` draws group 0's *text* for the href and the body group's
*rendered html* for the content, at once. This is why Sup keeps every output live
simultaneously rather than building one tree and rendering per target (the Pollen/
Typst approach). It is the one deliberate divergence from the prior art.

## Delegation: the essence of `\begin`

`\begin` does only one thing: it **collects lines and hands the body to another
rule**, named from its own line. `\begin blockquote` opens a block *named*
`blockquote`; the collected lines accumulate; `blockquote`'s `block` slot renders
the result. `blockquote` never learns it was inside a block — it just renders a
body. (Grounded: `getBlockName` reads "blockquote" off the line; the collector that
drives lifetime is `begin`; `interpretBlock` renders through `blockquote`.)

The delegating rule still forms structure — it creates the block node in the scope
tree — and delegates only *how that node renders*. So delegation is two roles on
one node: `\begin` forms + names, the named rule renders.

**Design decision (generalize it):** the delegation target is resolved from a
group, not hardwired to `\begin`. Any rule may render its body through the rule
named in a group. `\begin` is just the canonical user of that capability (its name
source is the line tail rather than a brace group).

## Block grouping: framework-owned, word-free

A content rule never writes open/close logic. The framework owns block lifetime as
a phase it sets on the block scope:

```ts
type CollectionPhase = "opening" | "collecting" | "closing" | "closed";
```

`opening`/`closing` lines are boundaries that emit nothing; `collecting` folds; the
block leaves the stack at `closed`. (This enum replaced the old `"__begin__"`/
`"__end__"` sentinel strings.) A rule's only say in lifetime is a declaration that
replaced the old per-rule `collect()` + `getBlockName()`:

```ts
// delegate replaces getBlockName; delimiting replaces collect. Delegation (who
// renders) is separate from delimiting (lifetime): \begin does both; \section
// self-delimits and renders itself.
delegate?: string | ((g: Groups) => string);   // render this block through the named rule
type Delimiting =
  | { opens: { close: string } }                                  // \begin: paired
  | { self: { rank: number; family?: string; heading?: boolean } }; // \section, \-
```

The two grouping kinds, both expressible name-free:

- **Paired** (`\begin` / `\end`): two rules. The opener names its closer
  (`close: "end"`); the closer carries nothing and is recognized by *matching* an
  open block's declared `close`. (That is why today's `endRule` is empty — it is
  referenced, it does not reference. `{ close: true }` is therefore unnecessary.)
  Nesting: an `\end` closes the nearest open block expecting it.
- **Self-delimiting** (`\section`, `\-`): one rule that is its own delimiter. The
  next occurrence — or a shallower-rank one, or EOF — ends it. `\-` already proves
  the single-level case (it closes on its own recurrence). Ranked nesting
  (`\section` < `\subsection`) is the generalization.

What the framework owns (the rule only declares data):

1. **The phase machine** — synthesized per `Delimiting` variant.
2. **Closer matching** — by the opener's declared `close` name.
3. **Scoped rank comparison** — a self-delimiter's `rank` is compared only against
   open self-delimiters *in the same block scope*, never document-global. This is
   the capability the old per-rule `collect(name)` callback structurally could not
   provide (it received only a name string), so it moves into the framework.
4. **Descendant unwinding** (`terminatesBelow`) — closing a block first closes its
   open descendants, so `\-` closes when its enclosing `\end` fires without naming
   it. Only a paired close (→ `"closing"`) unwinds descendants; a self-sibling
   close (→ `"closed"`, the next `\-`) stays scoped to its own list.
5. **Boundary gating** — `opens`/closer lines emit nothing; a self-delimiter's line
   renders (it carries the item content), unless `heading: true` gates it as `g.head`.

## `\section` — self-delimiting, ranked

`\section`/`\subsection` are self-delimiting rules — no `\end`:

- They declare `delimiting: { self: { rank, family: "section", heading: true } }` —
  `\section` rank 1, `\subsection` rank 2 — sharing the `"section"` family.
- Opening a `\section` (rank 1) first closes any open section of rank ≥ 1, so an
  open `\subsection` (rank 2) and an open `\section` both close; a `\subsection`
  (rank 2) closes only opens of rank ≥ 2, so it *nests* inside an open `\section`.
- `heading: true` gates the opener line as `g.head` (the heading); the following
  lines collect as `g.body`.
- html `<section><h1>{g.head}</h1>{g.body}</section>`; elements a `section` element
  with an `h1`/`h2` heading child. Closed by a peer/ancestor section, a descendant
  unwind, or EOF — never `\end`. See `test/fixtures/section`.

## Writing a rule

A rule is a `RuleSpec` passed to `defineRule` (`src/index.ts`), which
compiles it down to the engine's internal `PartialRule`:

```ts
interface RuleSpec {
  name?: string;                     // the tag (\name); omit for the default rule
  aliases?: string[];
  outputs?: { [output: string]: {    // text · html · elements · errors · metadata
    literal?: (node, scope) => contribution;  // raw text/nodes — escaping lives here
    inline?:  (g, scope)    => contribution;  // \b{x} — a span within a line
    line?:    (g, scope)    => contribution;  // \h1 x — the line's block element, replaces <p>
    block?:   (g, scope)    => contribution;  // a collected block's wrapper
  } };
  childRules?: RuleSpec[];           // tags scoped inside this rule's block (\- in steps)
  delegate?:  string | ((g) => string);   // render this block through the named rule
  delimiting?:
    | { opens: { close: string } }                                  // paired
    | { self: { rank: number; family?: string; heading?: boolean } }; // self
}
```

A slot returns its **contribution**; the framework folds it into the parent (no
manual `parent + …`). Returning the output's empty value contributes nothing.

`g` (`Groups`) is the rule's groups, with every output exposed at once:
- `g[0]`, `g[1]`, … — positional groups (inline args); each has `.text`/`.html`/`.elements`.
- `g.body` — the primary group: the last inline group, or a line/block's collected content.
- `g.head` — a block opener line (a `\section` heading); empty otherwise.
- `g.length` — positional group count.

```ts
defineRule({ name: "b",  outputs: { html: { inline: (g) => `<strong>${g.body.html}</strong>` } } });
defineRule({ name: "h1", outputs: { html: { line:  (g) => `<h1>${g.body.html}</h1>` } } });
// cross-output: href from the text channel, body from the html channel, at once
defineRule({ name: "link", outputs: { html: { inline: (g) =>
  g.length === 0 ? "" : `<a href="${g[0].text}">${g.body.html}</a>` } } });
defineRule({ name: "begin", delegate: (g) => (g[0]?.text ?? g.body.text).trim(),
                            delimiting: { opens: { close: "end" } } });
defineRule({ name: "-",     delimiting: { self: { rank: 0 } } });
```

A rule fills only the cells it needs; the rest fall through the default cascade
(`noop ← default ← rule`). Rules merge **by name** across the standard library, so a
tag's html, elements, and delimiting can live in separate sections — but each output's
slots must be declared where the channel already exists at registration time, which
is why `\section`'s rendering lives in `html.ts`/`elements.ts` while its delimiting
and `text` (always present) live in `base.ts`.

### A new output channel

An output declares how its contributions fold, via `defineOutput`:

```ts
interface OutputKind { empty: any; combine(parent, contribution): any; trim(value): any; }
defineOutput("elements", { empty: [], combine: concat, trim });  // arrays, not strings
```

String outputs (`text`, `html`) use the default — concatenation, `""` empty, string
trim. `elements` registers array semantics (`concat` with adjacent-string merging).

## Status

- **Implemented & green (233 fixtures, `tsc --strict` clean):**
  - The `CollectionPhase` enum replacing `"__begin__"`/`"__end__"`.
  - The `metadata` output, built generically from `dataType`/`childRules`.
  - The `(slot × output)` rule API (`src/index.ts`): `defineRule` compiles
    `outputs[output].{literal,inline,line,block}` slot fns down to the engine's
    `OutputBuilder`, with a per-output `OutputKind` (empty / combine / trim).
    `html.ts` and `elements.ts` are fully ported, byte-identical; `text` is the
    framework default.
  - **`delegate` + `delimiting` replacing `collect`/`getBlockName`:** `defineRule`
    synthesizes `getBlockName` from `delegate` and `collect` from `delimiting`
    (`opens` paired; `self` by scoped rank/family, `heading` gating the opener).
    `interpreter.ts` owns the **descendant-unwind** (`terminatesBelow`). `base.ts`
    is fully ported — `\begin` (`opens`), `\-` (`self` rank 0), `\section`/
    `\subsection` (`self` ranks 1/2, `heading`). No rule hard-codes a tag name; the
    core stays word-free.
  - **`\section`/`\subsection`** — new self-delimiting, ranked-nesting behavior
    with `test/fixtures/section`.
- **Not yet built:** `errors` is still per-rule reducers (`errors.ts`); moving it
  to framework-generated diagnostics (unknown tag / illegal position / position
  spans, all of which the framework already knows) is a separate engine change.

## Remaining

Everything above is built and green (233 fixtures; output fixtures under
`test/fixtures/**` are the contract). Open items: `errors` (above), and the
**D1**/**D2** designs below — escapes & stray significant characters, and the
index-based scanner.

---

## D1 — Escapes and stray significant characters

(unchanged — see commit d171b6a / spec Issue boxes)

Stray `{ } |` render literally + a non-fatal `errors` diagnostic (no dropping); a
backslash before a significant char is a lexical escape → that char as text;
needed only in construct position (`\foo\{`, `\b{a\}b}`, `\\`); `\`+space / `\`+newline
are a separate whitespace/break concern.

## D2 — Index-based, line-oriented scanner

(unchanged — see commit 0d03caf)

`tokenizeLine(line, carry)`, carry = active escape fence; line-boundary resume;
`Lexer` interface unchanged; `tokens.json` byte-identical (coalesce multi-line
escape text); property test line-level.
