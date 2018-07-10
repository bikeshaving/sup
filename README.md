<h1>SUP (Simple markUP language)</h1><p>An extensible, human-friendly markup language.</p><h2>Overview</h2><p>Sup is a lightweight markup language designed to allow non-technical people to write multimedia-rich, interactive documents. It is about as easy to learn as punctuation. Sup can be used to produce any type of output, including html and json, and the API can be extended by developers to interpret domain-specific markup.</p><h2>Syntax</h2><p>A Sup document is composed of tags and groups. Tags start with a backslash (<code>\</code>), continue with a self-descriptive word, and can be followed by any number of groups delimited by braces (<code>{</code>,<code>}</code>). For example:</p><pre><code class="language-sup">The last word of this sentence is \b{bold}.
\link{http://example.com}{This sentence is a link.}
</code></pre><p>Tags and groups are used to mark and delimit text which should produce output different from regular text.</p><p>The standard sup interpreter also allows line-based tags to modify lines without the use of braces when they begin the line.</p><pre><code class="language-sup">\h1 This line is a header.
This is regular text.
</code></pre><p>Additionally, the standard sup interpreter allows for multiline tags using the special tags <code>\begin</code> and <code>\end</code>.</p><pre><code class="language-sup">\begin blockquote
This is a blockquote with multiple lines.
This is the second within the blockquote.
\end

\blockquote This is a single-line blockquote.
</code></pre><pre><code class="language-javascript">console.log("hello");
</code></pre><p>This is necessary because the sup parser prevents brace-delimited groups from spanning multiple lines.</p><h2>Usage</h2>
