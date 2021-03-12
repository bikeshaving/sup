<h1>Sup (Simple markUP language)</h1>
<p>An extensible, human-friendly markup language.</p>
<h2>Overview</h2>
<p>Sup is a lightweight markup language designed to allow non-technical people to write multimedia-rich, interactive documents. It is about as easy to learn as punctuation. Developers can extend the Sup interpreter to read domain-specific markup and produce any kind of output, including json and html.</p>
<h2>Syntax</h2>
<p>A Sup document is composed of tags and groups. Tags start with a backslash (<code>\</code>), continue with a self-descriptive word, and can be followed by any number of groups delimited by braces (<code>{</code>,<code>}</code>). For example:</p>
<pre><code class="language-Sup">The last word of this sentence is \b{bold}.
\link{http://example.com}{This sentence is a link.}
</code></pre>
<p>Tags and groups are used to mark and delimit text which should produce output different from regular text.</p>
<p>The standard Sup interpreter also allows line-based tags to modify lines without the use of braces when they begin the line.</p>
<pre><code class="language-sup">\h1 This line is a header.
This is regular text.
</code></pre>
<p>The Sup parser prevents brace-delimited groups from spanning multiple lines. To facilitate multiline groups, the standard Sup interpreter defines the special tags <code>\begin</code> and <code>\end</code>.</p>
<pre><code class="language-sup">\begin blockquote
This is a blockquote with multiple lines.
This is the second within the blockquote.
\end
\blockquote This is a single-line blockquote.
</code></pre>
<h2>Usage</h2>
<pre><code class="language-javascript">console.log("testing github markup codeblocks");
</code></pre>


