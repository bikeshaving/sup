<h1>Sup</h1><p><em>One source. Every representation.</em></p><p>Sup is an extensible markup language. A document is parsed <strong>once</strong> and projects <strong>simultaneously</strong> into every output its rules define — rendered HTML, a structured element tree, extracted metadata, and diagnostics. Your content and your data are the same document.</p><h2>One parse, many outputs</h2><pre><code class="language-javascript">import {Interpreter} from "@b9g/sup";
import {base} from "@b9g/sup/rules";

const interpreter = new Interpreter(base);
const result = interpreter.interpret("\\h1 Hello, \\b{world}");

result.html;      // "&lt;h1&gt;Hello, &lt;strong&gt;world&lt;/strong&gt;&lt;/h1&gt;"
result.text;      // "Hello, world\n"
result.elements;  // [{type: "h1", children: [...]}]
result.metadata;  // whatever your rules extract
result.errors;    // non-fatal diagnostics, with source positions</code></pre><p>There is no separate pass for the HTML, the tree, and the data. One <code>interpret()</code> call hands you all of them, built together. That is the whole idea: a document is not source that compiles to <em>one</em> output — it is a source that projects into <em>many</em> at once.</p><p>Interpretation is also incremental. <code>interpretPartial</code> returns a small, serializable state you can keep per line and resume from, so Sup can run inside an editor and reinterpret a document as it is typed.</p><h2>Nothing is built in</h2><p>The interpreter hard-codes no tags and no output types. It has no special knowledge of <code>\h1</code>, <code>\b</code>, or even <code>\begin</code> — each is an ordinary rule, and the base rules are simply one set of rules.</p><p>Swap or extend that set and you change the language. Because the engine never refers to a tag by name, the entire vocabulary can be translated into another human language without touching the engine. Outputs are open the same way: no tag and no output is privileged.</p><h2>Syntax</h2><p>A Sup document is plain text. A tag starts with a backslash (<code>\</code>), continues with a word naming the tag, and may be followed by brace-delimited groups (<code>{</code>, <code>}</code>):</p><pre><code class="language-sup">The following word is in \i{italics}. \b{This sentence is in bold.}
\link{https://example.com}{This sentence is a link.}</code></pre><p>When certain tags begin a line, they act on the whole line. Newlines are significant: one line is one paragraph.</p><pre><code class="language-sup">\h1 This line is a heading.
This is regular text.</code></pre><p>Brace groups cannot span lines. For content that runs across many lines, <code>\begin</code> and <code>\end</code> gather every line between them into one block, named by the word after <code>\begin</code>:</p><pre><code class="language-sup">\begin ul
\- one source
\- many representations
\end</code></pre><p>A group must touch its tag, with no space between: <code>\b{bold}</code>, not <code>\b {bold}</code>. A backslash before a significant character escapes it (<code>\\</code>, <code>\{</code>). When a tag needs text exactly as written, its group is delimited by pipes instead of braces; the contents are left unparsed.</p><h2>Define your own tags</h2><p>A rule maps a tag to a contribution in any output. Give it a slot per output, and the same tag both <strong>renders</strong> and <strong>yields structured data</strong> — from the same parse:</p><pre><code class="language-javascript">import {Interpreter, defineRule} from "@b9g/sup";
import {base} from "@b9g/sup/rules";

const rating = defineRule({
  name: "rating",
  outputs: {
    html: {inline: (g) =&gt; `&lt;span class="stars"&gt;${"★".repeat(+g[0].text)}&lt;/span&gt;`},
    elements: {inline: (g) =&gt; [{type: "rating", props: {value: +g[0].text}}]},
  },
});

const interpreter = new Interpreter([...base, {rules: [rating]}]);
const result = interpreter.interpret("I rate it \\rating{5}.");

result.html;      // '&lt;p&gt;I rate it &lt;span class="stars"&gt;★★★★★&lt;/span&gt;.&lt;/p&gt;'
result.elements;  // [..., {type: "rating", props: {value: 5}}, ...]</code></pre><p>You never have to choose between prose and structured data. One tag feeds both.</p><h2>Metadata</h2><p>Tags declared before <code>\begin document</code> become the document&#39;s metadata. A rule with a <code>dataType</code> collects the lines under it, so a document carries its own structured record:</p><pre><code class="language-sup">\title Why Sup is interesting
\begin author
\name Brian Kim
\email brian@example.com
\end
\begin tags
markup
documents
\end
\begin document
The body of the document goes here.
\end</code></pre><p>Given rules for <code>title</code>, <code>author</code> (an <code>object</code>), and <code>tags</code> (an <code>array</code>), that document yields:</p><pre><code class="language-json">{
  "title": "Why Sup is interesting",
  "author": {"name": "Brian Kim", "email": "brian@example.com"},
  "tags": ["markup", "documents"]
}</code></pre><p>The prose and the record come out of the same parse. There is no front matter to keep in sync.</p><h2>Install</h2><pre><code class="language-shell">npm install @b9g/sup</code></pre><h2>Documentation</h2><ul><li><p><a href="docs/guide.sup">Guide</a> — what Sup is, defining your own tags, and why the word-free core matters</p></li><li><p><a href="docs/spec.bs">Specification</a> — the normative rules and the conformance suite</p></li><li><p><a href="docs/rule-system.sup">Rule system</a> — how the engine and <code>defineRule</code> work</p></li></ul>
