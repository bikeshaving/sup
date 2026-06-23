# Rule system — design note (M3)

The contract is [the spec](spec.bs); this is the implementation design and the
decisions that change current behavior (each flagged in the spec with an Issue).

## Model

Rules build **one element tree**; each output is a **renderer** over it.

```ts
type Node    = Element | string;
type Element = {type: string; props: Record<string, unknown>; children: Node[]};
type Group   = {children: Node[]; text: string};   // see "Groups"
type Rule    = {name: string; build(groups: Group[]): Node; scope?: ScopeOpts};
type Output<T> = (tree: Node) => T;                 // a renderer
```

- `text`/`html`/`elements` come from renderers over the tree. `errors` is a side
  channel (diagnostics + position). `metadata` is a renderer over the pre-document
  subtree.
- A rule reaches a group's other outputs via `group.text` — that's the
  cross-output composition (`\link` href = `g[0].text`, body = `g.at(-1).children`).

### Groups

The **parser** normalizes all four delimiters into one `Group`, so rules are
delimiter-agnostic:

| delimiter | spans | parsed |
|---|---|---|
| `{ … }` | line | yes |
| `\| … \|` | many | no (verbatim) |
| line tail of a line-leading tag | line | yes |
| `\begin … \end` | many | yes |

So `\h1 x`, `\h1{x}`, `\begin h1…\end` all hand the rule one group `{children:["x"]}`.

### Primitives

```ts
el(type, props?, ...children): Element
rule(name, build, scope?): Rule
wrap(name, type): Rule          // rule(name, g => el(type, {}, ...g.at(-1).children))
list(name, type): Rule          // \- items (child rule), segmented at render → <li>
revise(name, build): Rule       // build(prev, own) → Element  (look-behind; caption)
output(table): Output           // table: {[type]: (props, kids) => T} + text leaf, #line, #root
```

`#line`/`#root` are the only structural types the core makes (a text leaf, a line,
the document) — keyed however is convenient internally; not author-facing.

## Collection (word-free)

Core exposes a scope stack with three name-free moves: **open** a scope (carries
child rules + a text policy), **close** the nearest scope (optional name match),
**collect** lines into the current scope until closed. Standard rules trigger
them; neither names the other:

```ts
begin = {name: "begin", block: {open: (line) => line.argText()}};  // content rule = line arg
end   = {name: "end",   block: {close: true}};                     // \end / \end name (match)
```

- items: `\-` is a child rule of list scopes; the list rule segments at items.
- verbatim: `code`/`codeblock` open a scope with text policy = verbatim.

This is why `__begin__`/`__end__` disappear: the interpreter only ever does
open/close/collect and names nothing.

## i18n (core invariant)

The core is **word-free**; the **standard library is the localization layer**.
Element types are the fixed output bridge — `\b` and `\gras` both build a `strong`
element. A translation is a **name table**, nothing else:

```ts
const library = (n) => [wrap(n.bold, "strong"), wrap(n.italic, "em"), /* … */];
library(en);   // b, i, …      library(fr);   // gras, italique, …
```

## Standard library (complete)

```js
// rules — English name table; types are fixed
wrap("b","strong"), wrap("i","em"), wrap("strike","strike"),
wrap("code","code", {verbatim: true}),
...range(1,6).map((n) => wrap(`h${n}`, `h${n}`)),
wrap("blockquote","blockquote"),                 // line · brace · \begin…\end, all free
rule("hr", () => el("hr")),
rule("link",  (g) => el("a",   {href: g[0].text}, ...g.at(-1).children)),
rule("image", (g) => el("img", {src: g[0].text, alt: g[1]?.text})),
rule("codeblock", (g) => el("codeblock", {lang: g[0]?.text}, ...g.at(-1).children), {verbatim:true}),
list("steps","ol"), list("points","ul"),
revise("caption", (prev, own) => el("figure", {}, prev, el("figcaption", {}, ...own.children))),
begin, end,
```

```js
// html output
output({
  text:    escapeHTML,
  "#line": (_, c) => `<p>${c}</p>`,
  strong: (_,c)=>`<strong>${c}</strong>`, em:(_,c)=>`<em>${c}</em>`, strike:(_,c)=>`<strike>${c}</strike>`,
  code:   (_,c)=>`<code>${c}</code>`,
  ...fromEntries(range(1,6).map((n)=>[`h${n}`, (_,c)=>`<h${n}>${c}</h${n}>`])),
  a:   (p,c)=>`<a href="${p.href}">${c}</a>`,
  img: (p)  =>`<img src="${p.src}"${p.alt?` alt="${p.alt}"`:""}>`,
  hr:  ()   =>`<hr>`,
  blockquote:(_,c)=>`<blockquote>${c}</blockquote>`,
  ol:(_,c)=>`<ol>${c}</ol>`, ul:(_,c)=>`<ul>${c}</ul>`, li:(_,c)=>`<li>${c}</li>`,
  figure:(_,c)=>`<figure>${c}</figure>`, figcaption:(_,c)=>`<figcaption>${c}</figcaption>`,
  codeblock:(p,c)=>`<pre><code class="${p.lang?`language-${p.lang}`:""}">${c}</code></pre>`,
})
// text output: {text: s=>s, "#line": (_,c)=>c+"\n", default: (_,c)=>c}
```

## Build plan

Output fixtures (`text`/`html`/`elements`/`errors`) are the contract; `tokens.json`
/`cst.json` are internal and regenerated. `bun test` green at each step.

1. **Scanner** — index-based `tokenizeLine`; keep the `Lexer` API and `tokens.json`;
   property test → line-level. (D2)
2. **Parser** — emit normalized `Group`s + scope/block structure; regenerate `cst.json`.
3. **Engine** — element tree + scope stack (open/close/collect); no per-output reducers.
4. **Outputs** — `html`, `text` renderers; reproduce `html.html`/`text.txt` byte-for-byte.
5. **Std lib** — port to `el`/`rule`/`wrap`/`list`/`revise`; reproduce `elements.json`/`errors.json`.
6. **D1 behavior** — escapes + literal stray characters; regenerate the few affected fixtures.
7. **Metadata (M4)** — `metadata` renderer; re-enable its fixtures.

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
