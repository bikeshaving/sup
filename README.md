<h1>The Sup markup language</h1><p>Sup is an extensible, human-friendly markup language for writing multimedia-rich, interactive documents. It aims to be as easy to learn as punctuation, and as flexible as the programs that read it.</p><h2>Nothing is built in</h2><p>The Sup interpreter hard-codes no tags and no output types. It has no special knowledge of <code>\h1</code>, <code>\b</code>, or even <code>\begin</code> — each is an ordinary rule, and the standard library is simply one set of rules. Swap or extend that set and you change the language: because the engine never refers to a tag by name, the entire vocabulary can be translated into another human language without touching the engine.</p><p>Output is open in the same way. One parse can produce plain text, HTML, a structured element tree, document metadata, or any output a rule defines. No tag and no output is privileged.</p><h2>Syntax</h2><p>A Sup document is plain text. A tag starts with a backslash (<code>\</code>), continues with a word naming the tag, and may be followed by any number of brace-delimited groups (<code>{</code>, <code>}</code>):</p><pre><code class="language-sup">The following word is in \i{italics}. \b{This sentence is in bold.} \link{https://example.com}{This sentence is a link.}
\image{https://example.com/image.png}{This is an image description.}</code></pre><p>When certain tags begin a line, they act on the whole line:</p><pre><code class="language-sup">\h1 This line is a heading.
This is regular text.</code></pre><p>Brace groups cannot span multiple lines. For content that runs across many lines, the standard library provides <code>\begin</code> and <code>\end</code>, which gather every line between them into one block named by the word after <code>\begin</code>:</p><pre><code class="language-sup">\begin blockquote
This is a blockquote with multiple lines.
This is a second line within the blockquote.
\end</code></pre><p>When a tag needs to hold text exactly as written — like the code samples above — its group is delimited by pipes instead of braces. The contents of a pipe group are left unparsed.</p><h2>JavaScript API</h2><p>An interpreter is built from a set of rules and run over a source string. The result holds every output those rules produced:</p><pre><code class="language-javascript">import { Interpreter } from "@b9g/sup";
import { standard } from "@b9g/sup/standard";

const interpreter = new Interpreter(standard);
const result = interpreter.interpret("\\h1 Hello, \\b{world}");

result.html;      // "&lt;h1&gt;Hello, &lt;strong&gt;world&lt;/strong&gt;&lt;/h1&gt;"
result.text;      // "Hello, world\n"
result.elements;  // a structured element tree
result.metadata;  // extracted document metadata
result.errors;    // non-fatal diagnostics</code></pre><p>A single parse yields every output at once. To interpret incrementally — for an editor — keep the state each call returns and resume from it line by line with <code>interpretPartial</code>.</p>
