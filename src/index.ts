// ======================================================================
// SYNTAX TREE
// ======================================================================

export interface Point {
	// 0-based index into the input.
	offset: number;
	// 1-based line and column (the input starts at line 1, column 1).
	line: number;
	column: number;
}

export interface Position {
	start: Point;
	end: Point;
}

export interface AbstractNode {
	type: string;
	position: Position;
}

export interface TextNode extends AbstractNode {
	type: "text";
	value: string;
}

export interface NewlineNode extends AbstractNode {
	type: "newline";
	value: string;
}

export interface ErrorNode extends AbstractNode {
	type: "error";
	value: string;
}

export interface TagNode extends AbstractNode {
	type: "tag";
	value: string;
	name: string;
}

export interface BoundaryNode extends AbstractNode {
	type: "boundary";
	value: string;
}

export type LiteralNode =
	TextNode | NewlineNode | ErrorNode | TagNode | BoundaryNode;

type ChildNode = TextNode | NewlineNode | ErrorNode | InlineNode;

export interface GroupNode extends AbstractNode {
	type: "group";
	open: BoundaryNode;
	close?: BoundaryNode;
	children: ChildNode[];
	escape?: boolean;
}

export interface InlineNode extends AbstractNode {
	type: "inline";
	children: GroupNode[];
	tag: TagNode;
	escape?: boolean;
}

export interface LineNode extends AbstractNode {
	type: "line";
	children: ChildNode[];
}

export interface RootNode extends AbstractNode {
	type: "root";
	children: LineNode[];
}

export type ParentNode = GroupNode | InlineNode | LineNode | RootNode;

export type Node = LiteralNode | ParentNode;

// ======================================================================
// SCANNER
// ======================================================================

interface TypedNode<T extends string> extends Record<string, any> {
	type: T;
	position: Position;
	value: string;
}

const START: Point = {offset: 0, line: 1, column: 1};

// An index-based scanner over an input string. The current position is tracked
// as plain numbers (offset/line/column) and the start of the pending token as a
// mark; tokens are emitted as byte spans, so no Point objects are cloned per
// character. `offset` carries across resumed chunks (seeded from `point`), while
// `index` is local to this chunk's input — this is what lets a lexer resume from
// a line boundary without reprocessing the whole document.
class Scanner {
	readonly input: string;

	// Current position.
	index: number;
	offset: number;
	line: number;
	column: number;

	// Mark: the start of the pending token.
	markIndex: number;
	markOffset: number;
	markLine: number;
	markColumn: number;

	constructor(input: string, point: Point = START) {
		this.input = input;
		this.index = 0;
		this.offset = point.offset;
		this.line = point.line;
		this.column = point.column;
		this.markIndex = 0;
		this.markOffset = point.offset;
		this.markLine = point.line;
		this.markColumn = point.column;
	}

	point(): Point {
		return {offset: this.offset, line: this.line, column: this.column};
	}

	// The characters consumed but not yet emitted as a token. A caller needs this
	// to decide what the pending run *is* before committing it to a token type.
	pending(): string {
		return this.input.slice(this.markIndex, this.index);
	}

	peek(): string | undefined {
		return this.input[this.index];
	}

	next(): void {
		if (this.index >= this.input.length) {
			return;
		}
		const ch = this.input[this.index];
		this.index += 1;
		this.offset += 1;
		this.column += 1;
		if ((ch === "\r" && this.input[this.index] !== "\n") || ch === "\n") {
			this.column = 1;
			this.line += 1;
		}
	}

	consumeWhile(test: string | RegExp): string {
		if (typeof test === "string") {
			let result = "";
			let ch = this.peek();
			while (ch) {
				if (
					ch !== test[0] ||
					(test.length > 1 &&
						test !== this.input.slice(this.index, this.index + test.length))
				) {
					break;
				}
				result += ch;
				this.next();
				ch = this.peek();
			}
			return result;
		}

		// A regex match advances by its whole length without per-character newline
		// handling; the callers are the name patterns, which never match a newline.
		if (this.peek() == null) {
			return "";
		}
		test.lastIndex = this.index;
		const match = test.exec(this.input);
		if (match != null && match.index === this.index) {
			const result = this.input.slice(this.index, test.lastIndex);
			this.index += result.length;
			this.offset += result.length;
			this.column += result.length;
			return result;
		}
		return "";
	}

	consumeUntil(test: string): string {
		let result = "";
		let ch = this.peek();
		while (ch) {
			if (
				ch === test[0] &&
				(test.length <= 1 ||
					test === this.input.slice(this.index, this.index + test.length))
			) {
				break;
			}
			result += ch;
			this.next();
			ch = this.peek();
		}
		return result;
	}

	reset(): void {
		if (this.markIndex === this.index) {
			return;
		}
		this.markIndex = this.index;
		this.markOffset = this.offset;
		this.markLine = this.line;
		this.markColumn = this.column;
	}

	token<T extends string>(type: T): TypedNode<T> | undefined {
		if (this.markIndex === this.index) {
			return undefined;
		}
		const value = this.input.slice(this.markIndex, this.index);
		const position: Position = {
			start: {
				offset: this.markOffset,
				line: this.markLine,
				column: this.markColumn,
			},
			end: {offset: this.offset, line: this.line, column: this.column},
		};
		this.reset();
		return {type, value, position};
	}
}

// ======================================================================
// LEXER
// ======================================================================

export type PartialNode = TextNode | TagNode | BoundaryNode;

export interface LexerState {
	point: Point;
	escape: string;
	stack: string[];
	partial?: PartialNode;
}

export interface LexerOptions {
	endOfInput: boolean;
}

// A tag's name is a word or one symbol, as in TeX. A word is a run of letters
// and digits in any script, so `\alpha+\beta` is two tags around a plus sign
// and the full stop in `\TeX.` is not part of the name. A symbol is any other
// single character, so `\-` and `\,` are names. Combining marks stay with the
// character they follow.
const nameRegExp = /[\p{L}\p{Nd}][\p{L}\p{M}\p{Nd}]*|[^\s\\{}|]\p{M}*/gu;

// What may still be added to a name that a chunk boundary cut short.
const wordStartRegExp = /^[\p{L}\p{Nd}]/u;
const wordTailRegExp = /[\p{L}\p{M}\p{Nd}]+/gu;
const markRegExp = /\p{M}+/gu;

// The characters that carry lexical meaning and so can be backslash-escaped:
// the tag marker, the group braces, and the escape-fence pipe. A backslash
// before one of these emits it as literal text rather than starting a tag.
// (A backslash before whitespace or a newline is a separate concern.)
const ESCAPABLE = new Set(["\\", "{", "}", "|"]);

const _options = Symbol("options");
const _scanner = Symbol("scanner");
const _flushText = Symbol("flushText");
const _completeTag = Symbol("completeTag");
const _completeEscape = Symbol("completeEscape");
const _readTag = Symbol("readTag");
const _unflushed = Symbol("unflushed");
const _strayDelimiter = Symbol("strayDelimiter");
const _readGroupOpen = Symbol("readGroupOpen");
const _readGroupClose = Symbol("readGroupClose");
const _readEscapeOpen = Symbol("readEscapeOpen");
const _readEscape = Symbol("readEscape");
const _readNewline = Symbol("readNewline");

// TODO: Not entirely clear why this is an iterator.
export class Lexer implements Iterable<LiteralNode> {
	input: string;
	state: LexerState;
	declare [_options]: LexerOptions;
	declare [_scanner]: Scanner;
	constructor(
		input: string,
		// By passing a partial node we make parsing resumable.
		state?: LexerState,
		{endOfInput = true}: Partial<LexerOptions> = {},
	) {
		this.input = input;
		this[_options] = {endOfInput};
		this[_scanner] = new Scanner(input, state && state.point);
		// Copy the incoming state so lexing never mutates the caller's snapshot: an
		// editor can resume from the same per-line state repeatedly. `stack` and
		// `partial` are the mutable parts; `point` is only ever replaced and
		// `escape` is a string.
		this.state = state
			? {
				point: state.point,
				escape: state.escape,
				stack: state.stack.slice(),
				// Clone the partial and its position: completing it mutates value and
				// reassigns position.end, which would otherwise reach into the caller's
				// snapshot through the shared nested objects.
				partial: state.partial
					? {
						...state.partial,
						position: {
							start: {...state.partial.position.start},
							end: {...state.partial.position.end},
						},
					}
					: undefined,
			}
			: {point: this[_scanner].point(), escape: "", stack: []};
	}

	point(): Point {
		return this[_scanner].point();
	}

	*[Symbol.iterator](): Generator<
		NewlineNode | ErrorNode | PartialNode,
		LiteralNode
	> {
		let partial: PartialNode | undefined = this.state.partial;
		if (partial) {
			switch (partial.type) {
				case "text": {
					// Carried text stays in state.partial; flushText (at a construct, or
					// at the end of this chunk) folds following text into it. Shadowing it
					// in `partial` too would double-emit it once flushText clears state.
					partial = undefined;
					break;
				}
				case "tag": {
					const escaped = this[_scanner].peek();
					if (
						partial.value === "\\" && escaped != null && ESCAPABLE.has(escaped)
					) {
						// A backslash deferred at the previous chunk boundary turns out to
						// escape a significant character. Undo the speculative "tag" push
						// and emit the escaped character as text.
						this.state.stack.pop();
						this[_scanner].next();
						const end = this[_scanner].point();
						this[_scanner].reset();
						const node: TextNode = {
							type: "text",
							value: escaped,
							position: {start: partial.position.start, end},
						};
						yield node;
						partial = undefined;
					} else {
						partial = this[_completeTag](partial);
					}
					this.state.partial = undefined;
					break;
				}
				case "boundary": {
					if (!/\|/.test(partial.value)) {
						throw new Error("Invalid partial boundary node value");
					}
					partial = this[_completeEscape](partial);
					this.state.escape = this.state.escape ? partial.value : "";
					this.state.partial = undefined;
					break;
				}
				default: {
					throw new Error("Invalid partial node type");
				}
			}
		}

		let ch = this[_scanner].peek();
		while (ch) {
			if (partial && partial.type !== "text") {
				yield partial;
				partial = undefined;
			}
			if (this.state.escape) {
				partial = yield *this[_readEscape]();
			} else {
				switch (ch) {
					case "\\": {
						partial = yield *this[_readTag]();
						break;
					}
					case "{": {
						yield *this[_readGroupOpen]();
						break;
					}
					case "}": {
						yield *this[_readGroupClose]();
						break;
					}
					case "|": {
						partial = yield *this[_readEscapeOpen]();
						break;
					}
					case "\r":
					case "\n": {
						yield *this[_readNewline](ch);
						break;
					}
					default: {
						this[_scanner].next();
					}
				}
			}
			ch = this[_scanner].peek();
		}

		// A deferred tag/boundary (its name or fence may continue in the next chunk)
		// or mid-fence verbatim content already sits in `partial`, with its preceding
		// text flushed. Otherwise fold any pending text — including a carried text
		// partial — into a single token via flushText, so a chunk boundary never
		// fragments a text run.
		if (!partial) {
			partial = this[_flushText]();
		}
		if (partial) {
			if (this[_options].endOfInput) {
				yield partial;
			} else {
				this.state.partial = partial;
			}
		}
		this.state.point = this[_scanner].point();
		return this.state as any as LiteralNode;
	}

	[_flushText](): TextNode | undefined {
		const partial = this.state.partial;
		if (partial && partial.type !== "text") {
			throw new Error("Flushing text when partial type is not text");
		}
		this.state.partial = undefined;
		const node = this[_scanner].token("text");
		if (node) {
			if (partial) {
				partial.value += node.value;
				partial.position.end = node.position.end;
				return partial;
			} else {
				return node;
			}
		} else if (partial) {
			return partial;
		}
	}

	[_completeTag](partial: TagNode): TagNode {
		// A symbol is already whole, apart from its marks; a word may go on.
		let rest = nameRegExp;
		if (partial.name !== "") {
			rest = wordStartRegExp.test(partial.name) ? wordTailRegExp : markRegExp;
		}

		const name = this[_scanner].consumeWhile(rest);
		partial.value += name;
		partial.name += name;
		partial.position.end = this[_scanner].point();
		this[_scanner].reset();
		return partial;
	}

	[_completeEscape](partial: BoundaryNode): BoundaryNode {
		const fence = this[_scanner].consumeWhile("|");
		partial.value += fence;
		partial.position.end = this[_scanner].point();
		this[_scanner].reset();
		return partial;
	}

	*[_readTag](): Generator<TextNode, TagNode | undefined> {
		const text = this[_flushText]();
		if (text) {
			yield text;
		}
		this[_scanner].next();
		const escaped = this[_scanner].peek();
		if (escaped != null && ESCAPABLE.has(escaped)) {
			// Lexical escape: "\x" for a significant x emits x as literal text. The
			// token spans the source "\x" but its value is the decoded character.
			this[_scanner].next();
			const node = this[_scanner].token("text") as TextNode;
			node.value = escaped;
			yield node;
			return undefined;
		}
		// Otherwise a tag. The name may be empty — before whitespace or a newline
		// (a distinct concern), or at a chunk boundary where the next character is
		// not yet known; the latter is re-decided on resume (see the iterator).
		this[_scanner].consumeWhile(nameRegExp);
		this.state.stack.push("tag");
		const node = this[_scanner].token("tag") as TagNode;
		node.name = node.value.slice(1);
		return node;
	}

	// The text sitting between the last token and the scanner: anything carried
	// over from the previous chunk, plus what this chunk has consumed since.
	[_unflushed](): string {
		const partial = this.state.partial;
		const carried = partial && partial.type === "text" ? partial.value : "";
		return carried + this[_scanner].pending();
	}

	// A group belongs to a tag only when it touches it: `\b{x}`, `\link{a}{b}`,
	// `\code|x|`. Anything in between — a word or a single space — ends the tag's
	// groups, and the delimiter that follows is an ordinary stray character.
	//
	// Whitespace used to be allowed there. That made a brace or a pipe later in a
	// sentence attach to an earlier tag: in `\b{x} | y | z` the pipes became a
	// second group of `\b`, and "x" vanished without a diagnostic.
	//
	// Returns the tokens to emit when the delimiter is stray, or undefined when it
	// really does open a group. `consume` advances past the delimiter.
	*[_strayDelimiter](
		consume: () => void,
	): Generator<TextNode | ErrorNode, void> {
		const text = this[_flushText]();
		if (text) {
			yield text;
		}
		consume();
		yield this[_scanner].token("error") as ErrorNode;
	}

	*[_readGroupOpen](): Generator<TextNode | ErrorNode | BoundaryNode, void> {
		const mode = this.state.stack[this.state.stack.length - 1];
		if (mode === "tag" && this[_unflushed]() === "") {
			this.state.stack.push("group");
			this[_scanner].next();
			yield this[_scanner].token("boundary") as BoundaryNode;
			return;
		}
		if (mode === "tag") {
			// The tag's groups have ended, so this brace opens nothing. The text
			// before it must be flushed first: emitting the brace without flushing
			// would slice from the end of the tag and swallow that text into the
			// brace token, losing it from every output.
			this.state.stack.pop();
		}
		// A stray brace still pairs with the next closing brace at its depth, so
		// that one is stray too and does not close the group around them: in
		// `\b{x {y} z}` the bold runs to the last brace. Both are reported.
		this.state.stack.push("brace");
		yield *this[_strayDelimiter](() => this[_scanner].next());
	}

	*[_readGroupClose](): Generator<TextNode | ErrorNode | BoundaryNode, void> {
		const text = this[_flushText]();
		if (text) {
			yield text;
		}
		this[_scanner].next();
		let mode = this.state.stack.pop();
		// Every tag opened inside this group is still on the stack, because a tag
		// stays there after its own groups close in case another group follows.
		// Pop all of them to reach the group being closed: "\\a{\\b}" leaves one,
		// "\\a{\\b{x} \\c{y}}" leaves two. Popping only one made the outer brace
		// of the second case a stray "}".
		while (mode === "tag") {
			mode = this.state.stack.pop();
		}
		if (mode === "group") {
			yield this[_scanner].token("boundary") as BoundaryNode;
		} else {
			// A "brace" is the stray opening brace this one pairs with, and it is
			// spent. Anything else stays open.
			if (mode && mode !== "brace") {
				this.state.stack.push(mode);
			}
			yield this[_scanner].token("error") as ErrorNode;
		}
	}

	*[_readEscapeOpen](): Generator<
		TextNode | ErrorNode,
		BoundaryNode | undefined
	> {
		const mode = this.state.stack[this.state.stack.length - 1];
		if (mode === "tag" && this[_unflushed]() === "") {
			this.state.escape = this[_scanner].consumeWhile("|");
			return this[_scanner].token("boundary") as BoundaryNode;
		}
		if (mode === "tag") {
			// As for a brace: text between the tag and the pipe ends its groups.
			this.state.stack.pop();
		}
		yield *this[_strayDelimiter](() => this[_scanner].consumeWhile("|"));
		return undefined;
	}

	*[_readEscape](): Generator<TextNode, TextNode | BoundaryNode | undefined> {
		let fence = "";
		if (this.state.partial) {
			if (this.state.partial.type !== "text") {
				throw new Error("Reading escape when partial type is not text");
			}
			const match = /\|+$/.exec(this.state.partial.value);
			if (match) {
				fence = match[0];
				const len = fence.length;
				this.state.partial.value = this.state.partial.value.slice(0, -len);
				this.state.partial.position.end.offset -= len;
				this.state.partial.position.end.column -= len;
			}
		}
		this[_scanner].consumeUntil(this.state.escape.slice(fence.length));
		const start = this.state.partial && fence
			? this.state.partial.position.end
			: this[_scanner].point();
		const text = this[_flushText]();
		if (!text) {
			throw new Error("Reading escape when scanner is exhausted");
		}
		if (this[_scanner].peek() != null) {
			yield text;
		} else {
			return text;
		}
		this[_scanner].consumeWhile("|");
		const node = this[_scanner].token("boundary");
		if (node) {
			node.position.start = start;
			node.value = fence + node.value;
			this.state.escape = "";
			return node;
		}

		return undefined;
	}

	*[_readNewline](ch: string): Generator<TextNode | NewlineNode, void> {
		const text = this[_flushText]();
		if (text) {
			yield text;
		}
		this[_scanner].next();
		this.state.stack = [];
		if (ch === "\r" && this[_scanner].peek() === "\n") {
			this[_scanner].next();
		}
		yield this[_scanner].token("newline") as NewlineNode;
	}
}

// ======================================================================
// PARSER
// ======================================================================

// Build a CST from the lexer's flat token stream. The open ancestry from the
// root down to the deepest unclosed node is held on an explicit stack; the top
// is always the node the next token attaches to. Lines are opened lazily — the
// first token at root (start of input or just after a newline) starts one.
export function parse(input: string): RootNode {
	const lexer = new Lexer(input);
	const root: RootNode = {
		type: "root",
		children: [],
		position: {start: lexer.point(), end: lexer.point()},
	};

	const stack: ParentNode[] = [root];
	const top = (): ParentNode => stack[stack.length - 1];

	const ensureLine = (position: Position): void => {
		if (top().type === "root") {
			const line: LineNode = {
				type: "line",
				children: [],
				position: {start: position.start, end: position.end},
			};
			root.children.push(line);
			stack.push(line);
		}
	};

	// A tag with no following group ("\a text", "\a\b") closes as soon as the next
	// token that isn't its group arrives.
	const closeDanglingInline = (at: Point): void => {
		if (top().type === "inline") {
			top().position.end = at;
			stack.pop();
		}
	};

	for (const node of lexer) {
		ensureLine(node.position);
		switch (node.type) {
			case "text":
			case "error": {
				closeDanglingInline(node.position.start);
				const parent = top() as LineNode | GroupNode;
				parent.children.push(node);
				parent.position.end = node.position.end;
				break;
			}
			case "tag": {
				closeDanglingInline(node.position.start);
				const parent = top() as LineNode | GroupNode;
				const inline: InlineNode = {
					type: "inline",
					children: [],
					tag: node,
					position: {start: node.position.start, end: node.position.end},
				};
				parent.children.push(inline);
				parent.position.end = node.position.end;
				stack.push(inline);
				break;
			}
			case "boundary": {
				const parent = top();
				if (parent.type === "group") {
					// A closing "}" for the group on top.
					parent.close = node;
					parent.position.end = node.position.end;
					stack.pop();
				} else if (parent.type === "inline") {
					if (node.value === "}") {
						// "\a{\b}" — the "}" closes the dangling inline, then its group.
						parent.position.end = node.position.start;
						stack.pop();
						const group = top() as GroupNode;
						group.close = node;
						group.position.end = node.position.end;
						stack.pop();
					} else {
						// An opening "{" or escape fence "|" starts a group under the tag.
						const group: GroupNode = {
							type: "group",
							open: node,
							children: [],
							position: {start: node.position.start, end: node.position.end},
						};
						if (/\|+/.test(node.value)) {
							group.escape = true;
						}
						parent.children.push(group);
						parent.position.end = node.position.end;
						stack.push(group);
					}
				} else {
					throw new Error(
						`Expected node type to be "group" or "inline" but found "${parent.type}"`,
					);
				}
				break;
			}
			case "newline": {
				while (top().type !== "line") {
					top().position.end = node.position.start;
					stack.pop();
				}
				const line = top() as LineNode;
				line.children.push(node);
				line.position.end = node.position.end;
				stack.pop();
				break;
			}
		}
	}

	if (root.children.length) {
		const line = root.children[root.children.length - 1];
		root.position.end = line.position.end;
	}

	return root;
}

// ======================================================================
// INTERPRETER
// ======================================================================

// Small stand-ins for the few lodash helpers this module needs, so the library
// carries no runtime dependencies.

function isPlainObject(value: unknown): boolean {
	if (value === null || typeof value !== "object") {
		return false;
	}
	const proto = Object.getPrototypeOf(value);
	return proto === Object.prototype || proto === null;
}

// Shallow copy of an array or plain object.
function clone<T>(value: T): T {
	return (Array.isArray(value) ? value.slice() : {...value}) as T;
}

// Map a plain object's values to a new object with the same keys.
function mapValues<T, U>(
	object: Record<string, T>,
	fn: (value: T, key: string) => U,
): Record<string, U> {
	const result: Record<string, U> = {};
	for (const key of Object.keys(object)) {
		result[key] = fn(object[key], key);
	}
	return result;
}

// A copy of `object` without the given keys.
function omit<T extends object>(object: T, keys: string[]): Partial<T> {
	const result: Partial<T> = {...object};
	for (const key of keys) {
		delete (result as Record<string, unknown>)[key];
	}
	return result;
}

// Recursive merge (like lodash's): later sources win; plain objects and arrays
// merge by key/index; undefined source values are skipped; functions and class
// instances are assigned as-is. Mutates and returns the first argument.
function merge(target: any, ...sources: any[]): any {
	for (const source of sources) {
		if (source == null) {
			continue;
		}
		for (const key of Object.keys(source)) {
			const sourceValue = source[key];
			if (sourceValue === undefined) {
				continue;
			}
			const targetValue = target[key];
			if (
				(isPlainObject(sourceValue) && isPlainObject(targetValue)) ||
				(Array.isArray(sourceValue) && Array.isArray(targetValue))
			) {
				merge(targetValue, sourceValue);
			} else {
				target[key] = sourceValue;
			}
		}
	}
	return target;
}

// Deep clone where a customizer may replace a subtree; returning undefined falls
// through to the default clone. Functions and class instances are preserved.
function cloneDeepWith(value: any, customizer: (value: any) => any): any {
	const custom = customizer(value);
	if (custom !== undefined) {
		return custom;
	}
	if (Array.isArray(value)) {
		return value.map((item) => cloneDeepWith(item, customizer));
	}
	if (isPlainObject(value)) {
		const result: Record<string, any> = {};
		for (const key of Object.keys(value)) {
			result[key] = cloneDeepWith(value[key], customizer);
		}
		return result;
	}
	return value;
}

// The lifecycle of a collecting block, owned by the framework: a block is
// `opening` on its delimiter line (e.g. \begin), `collecting` while it folds
// content lines, `closing` on its terminator line (e.g. \end), then `closed`.
// Rules drive transitions through these phases instead of inventing sentinel
// strings that the interpreter has to recognize.
export type CollectionPhase = "opening" | "collecting" | "closing" | "closed";

// A block stays on the scope stack while it is opening, collecting, or closing.
function isCollecting(phase: CollectionPhase | undefined): boolean {
	return phase === "opening" || phase === "collecting" || phase === "closing";
}

// A block's delimiter lines (opening and closing) contribute nothing to content.
function isBoundary(phase: CollectionPhase | undefined): boolean {
	return phase === "opening" || phase === "closing";
}

export interface GroupScope {
	type: "group";
	contents: Record<string, any>;
	position: Position;
	path: string[];
	name: string;
	open: BoundaryNode;
	close?: BoundaryNode;
}

export interface InlineScope {
	type: "inline";
	groups: GroupScope[];
	position: Position;
	path: string[];
	name: string;
	tag: TagNode;
}

export interface LineScope {
	type: "line";
	contents: Record<string, any>;
	position: Position;
	path: string[];
	taggable: boolean;
	revised: boolean;
	name?: string;
	tag?: TagNode;
	inline?: InlineScope;
	// What follows the tag that leads the line, without the tag's own
	// contribution. `contents` still holds the whole line.
	rest?: Record<string, any>;
	buffer?: TextNode | ErrorNode;
	// Set when the enclosing block's rule declares a `separator`: the line is
	// also folded cell by cell. `cells` are the finished ones, `cell` the one
	// being written. `contents` still holds the whole line.
	separator?: string;
	cells?: Array<Record<string, any>>;
	cell?: Record<string, any>;
}

export interface BlockScope {
	type: "block";
	contents: Record<string, any>;
	position: Position;
	path: string[];
	revised: boolean;
	collection: CollectionPhase | undefined;
	name: string;
	tag: TagNode;
	inline: InlineScope;
	line: LineScope;
	buffer?: LineScope | BlockScope;
}

export interface RootScope {
	type: "root";
	contents: Record<string, any>;
	position: Position;
	path: [];
	ended: boolean;
	buffer?: LineScope | BlockScope;
}

export type Scope =
	GroupScope | InlineScope | LineScope | BlockScope | RootScope;

export interface OutputBuilder<T> {
	literal(this: Rule, node: LiteralNode, scope: GroupScope | LineScope): T;
	inline(this: Rule, inline: InlineScope, scope: GroupScope | LineScope): T;
	// A line folds into its containing block, or into the root at end of input.
	line(
		this: Rule,
		line: LineScope | BlockScope,
		scope: BlockScope | RootScope,
	): T;
	// The root is also finalized through `block` when the document ends.
	block(this: Rule, block: BlockScope | RootScope): T;
}

// TODO: maybe implement and use DeepPartial or something
export interface PartialRule {
	name?: string;
	aliases?: string[];
	outputs?: Record<string, Partial<OutputBuilder<any>>>;
	childRules?: PartialRule[];
	collect?(
		this: Rule,
		name: string | undefined,
		collection: CollectionPhase | undefined,
	): CollectionPhase | undefined;
	getBlockName?(line: LineScope): string | undefined;
	reviseLine?: boolean;
	endOutput?: boolean;
	separator?: string;
	// Read by the base `metadata` output: what the rule's block collects into. A
	// rule without one is a scalar field.
	dataType?: "object" | "array";
}

// TODO: fix types b/c default rule doesn’t have anything besides outputs
export interface Rule {
	name?: string;
	aliases: string[];
	outputs: Record<string, OutputBuilder<any>>;
	childRules: Rule[];
	collect(
		name: string | undefined,
		collection: CollectionPhase | undefined,
	): CollectionPhase | undefined;
	getBlockName(line: LineScope): string | undefined;
	reviseLine: boolean;
	endOutput: boolean;
	separator?: string;
	dataType?: "object" | "array";
}

// The `line` builders defineRule compiled, which read a line's `rest`.
const lineSlots = new WeakSet<OutputBuilder<any>["line"]>();

function hasLineSlot(rule: Rule | undefined): boolean {
	return (
		rule != null &&
		Object.values(rule.outputs).some((builder) => lineSlots.has(builder.line))
	);
}

function cloneRule(rule: Rule): Rule {
	return cloneDeepWith(rule, (value) => {
		if (value instanceof Interpreter) {
			return value;
		}
	});
}

interface RuleCache {
	[name: string]: {rule: Rule; childCache: RuleCache};
}

const noopBuilder: OutputBuilder<undefined> = {
	literal: () => undefined,
	inline: () => undefined,
	line: () => undefined,
	block: () => undefined,
};

const textBuilder: OutputBuilder<string> = {
	literal(node, parent) {
		// Text and stray specials (error nodes) render their characters; a stray
		// "{" or "}" appears literally rather than being dropped.
		if (node.type !== "text" && node.type !== "error") {
			return parent.contents.text;
		}
		return parent.contents.text + node.value;
	},
	inline(scope, parent) {
		if (scope.groups.length === 0) {
			return parent.contents.text;
		}
		return (
			parent.contents.text +
			scope.groups[scope.groups.length - 1].contents.text.trim()
		);
	},
	line(scope, parent) {
		return parent.contents.text + scope.contents.text.trim() + "\n";
	},
	block(scope) {
		const text = scope.contents.text.trim();
		return text && text + "\n";
	},
};

export interface InterpretPartialOptions {
	endOfInput: boolean;
}

export interface InterpreterState extends LexerState {
	scopes: Scope[];
}

// A rule extension is a bundle a rules module exports: the outputs it
// introduces (`initial`), an optional override of the default rule, and its
// rules. Extensions are merged in registration order by the interpreter.
export interface RuleExtension {
	initial?: Record<string, any>;
	defaultRule?: PartialRule;
	rules?: PartialRule[];
}

const defaultRule: Rule = {
	aliases: [],
	childRules: [],
	outputs: {text: textBuilder},
	collect: () => undefined,
	getBlockName: () => undefined,
	reviseLine: false,
	endOutput: false,
};

const _rules = Symbol("rules");
const _ruleCache = Symbol("ruleCache");
const _completeRule = Symbol("completeRule");
const _createRuleCache = Symbol("createRuleCache");
const _updateRuleCache = Symbol("updateRuleCache");
const _finalize = Symbol("finalize");
const _terminatesBelow = Symbol("terminatesBelow");

export class Interpreter {
	initial: Record<string, any>;
	defaultRule: Rule;

	declare [_rules]: Rule[];
	declare [_ruleCache]: RuleCache;

	constructor(ruleExtensions: RuleExtension[] = []) {
		this.initial = {text: ""};
		this.defaultRule = defaultRule;
		this[_rules] = [];
		this[_ruleCache] = {};
		ruleExtensions.forEach((re) => this.extend(re));
	}

	extend({initial = {}, defaultRule = {}, rules = []}: RuleExtension): void {
		merge(this.initial, initial);
		Object.keys(initial).forEach(declareEmpty);
		this.defaultRule = this[_completeRule](defaultRule);
		this[_updateRuleCache](rules);
	}

	getRule(name: string | undefined, path: string[]): Rule | undefined {
		if (name == null) {
			return undefined;
		}
		let ruleCache = this[_ruleCache];
		for (const parent of path) {
			const childCache = ruleCache[parent] && ruleCache[parent].childCache;
			ruleCache = {...ruleCache, ...childCache};
		}
		return ruleCache[name] && ruleCache[name].rule;
	}

	interpret(input: string): Record<string, any> {
		const state = this.interpretPartial(input, undefined, {endOfInput: true});
		const scope = state.scopes[0];
		if (scope.type !== "root") {
			throw new Error("Invalid scope");
		} else if (state.scopes.length > 1) {
			throw new Error("Length of scopes is greater than 1 at end of input");
		}
		return scope.contents;
	}

	interpretPartial(
		input: string,
		state?: InterpreterState,
		{endOfInput = false}: Partial<InterpretPartialOptions> = {},
	): InterpreterState {
		let lexer: Lexer;
		let scopes: Scope[];
		if (state) {
			const {scopes: scopes1, ...lexerState} = state;
			lexer = new Lexer(input, lexerState, {endOfInput});
			scopes = clone(scopes1);
		} else {
			lexer = new Lexer(input, undefined, {endOfInput});
			const start = lexer.point();
			scopes = [
				{
					type: "root",
					contents: clone(this.initial),
					position: {start, end: start},
					path: [],
					ended: false,
				},
			];
		}
		for (const node of lexer) {
			let scope: Scope = scopes.pop()!;
			if (scope.type === "block" || scope.type === "root") {
				scopes.push(scope);
				scope = {
					type: "line",
					contents: clone(this.initial),
					position: {start: node.position.start, end: node.position.end},
					path: scope.path,
					taggable: true,
					revised: false,
				};
			}
			switch (node.type) {
				case "text":
				case "error": {
					// "\\a " or "\\a}"
					if (scope.type === "inline") {
						const parent = scopes.pop()!;
						scope = this.interpretInline(scope, parent);
					} else if (scope.type === "line" && scope.taggable) {
						scope = {...scope, taggable: !node.value.trim()} as LineScope;
						if (!scope.taggable) {
							scope = this.updateBlockScopes(scope, scopes);
						}
					}

					if (scope.type === "line" && scope.taggable) {
						scope = {...scope, buffer: node};
					} else {
						scope = this.interpretLiteral(node, scope);
					}
					break;
				}
				case "tag": {
					// "\\a\\b"
					if (scope.type === "inline") {
						const parent = scopes.pop()!;
						scope = this.interpretInline(scope, parent);
					} else if (scope.type === "line" && scope.taggable) {
						scope = this.updateBlockScopes(scope, scopes, node);
					}

					scopes.push(scope);
					scope = {
						type: "inline",
						groups: [],
						position: {start: node.position.start, end: node.position.end},
						path: scope.name ? scope.path.concat(scope.name) : scope.path,
						name: node.name,
						tag: node,
					};
					break;
				}
				case "boundary": {
					if (scope.type === "group") {
						scope = this.closeGroup(scope, node);
						const parent = scopes.pop()!;
						scope = this.interpretGroup(scope, parent);
					} else if (scope.type !== "inline") {
						throw new Error("Invalid scope");
						// "\\a{\\b{}}"
					} else if (node.value === "}") {
						const parent = scopes.pop()!;
						scope = this.interpretInline(scope, parent);
						if (scope.type !== "group") {
							throw new Error("Invalid scope");
						}
						scope = this.closeGroup(scope, node);
						const grandparent = scopes.pop()!;
						scope = this.interpretGroup(scope, grandparent);
					} else {
						scopes.push(scope);
						scope = {
							type: "group",
							contents: clone(this.initial),
							position: {start: node.position.start, end: node.position.end},
							path: scope.path,
							name: scope.name,
							open: node,
						};
					}
					break;
				}
				case "newline": {
					while (scopes.length > 1 && scope.type !== "line") {
						switch (scope.type) {
							case "group": {
								const parent = scopes.pop()!;
								scope = this.closeGroup(scope, node);
								scope = this.interpretGroup(scope, parent);
								break;
							}
							case "inline": {
								const parent = scopes.pop()!;
								scope = this.interpretInline(scope, parent);
								break;
							}
							default: {
								throw new Error("Invalid scope");
							}
						}
					}
					if (scope.type !== "line") {
						throw new Error("Invalid scope");
					}
					let parent: Scope;
					if (scope.name) {
						parent = this.createBlock(scope);
						const rule = this.getRule(scope.name, scope.path);
						if (rule && rule.reviseLine) {
							let grandparent = scopes.pop()!;
							if (grandparent.type !== "block" && grandparent.type !== "root") {
								throw new Error("Invalid scope");
							}
							if (grandparent.buffer) {
								const buffer = {...grandparent.buffer, revised: true};
								parent = {...parent, buffer};
								grandparent = {...grandparent, buffer: undefined};
							}
							scopes.push(grandparent);
						}
					} else {
						parent = scopes.pop()!;
					}
					scope = this.closeLine(scope, node);
					scope = this.interpretLine(scope, parent);
					break;
				}
			}
			scopes.push(scope);
		}
		if (endOfInput) {
			this[_finalize](scopes, lexer.point());
		}
		return {...lexer.state, scopes};
	}

	createBlock(scope: LineScope): BlockScope {
		const rule = this.getRule(scope.name, scope.path);
		const name = (rule && rule.getBlockName(scope)) || scope.name;
		if (!name) {
			throw new Error("Can't create block with anonymous line");
		}
		return {
			type: "block",
			contents: clone(this.initial),
			position: {start: scope.position.start, end: scope.position.end},
			path: scope.path,
			name,
			tag: scope.tag!,
			inline: scope.inline!,
			line: scope,
			revised: false,
			collection: rule && rule.collect(scope.name, undefined),
		};
	}

	interpretLiteral(node: LiteralNode, scope: Scope): GroupScope | LineScope {
		if (scope.type !== "group" && scope.type !== "line") {
			throw new Error("Invalid scope");
		}
		const rule = this.getRule(scope.name, scope.path) || this.defaultRule;
		const fold = (
			contents: Record<string, any>,
			literal: LiteralNode,
		): Record<string, any> => {
			const target = {...scope, contents};
			return mapValues(contents, (_, key) => {
				return rule.outputs[key].literal.call(rule, literal, target);
			});
		};
		const position = {start: scope.position.start, end: node.position.end};
		if (scope.type !== "line" || !scope.separator || node.type === "newline") {
			const line = {...scope, contents: fold(scope.contents, node), position};
			if (line.type === "line" && line.rest) {
				line.rest = fold(line.rest, node);
			}
			return line;
		}

		// A separated line. Cut the node at each separator: the pieces fold into
		// the current cell, and each separator finishes that cell and starts the
		// next. A significant separator ("|") arrives as a stray-character token
		// rather than inside text; it is the rule's delimiter here, not a mistake,
		// so the whole line records it as plain text and no diagnostic.
		const separator = scope.separator;
		let pieces: string[] | undefined;
		if (node.type === "error") {
			if (node.value === separator.repeat(node.value.length)) {
				pieces = Array.from({length: node.value.length + 1}, () => "");
			}
		} else if (separator !== "|") {
			// An escaped "\|" is text, so text is never cut at a significant
			// separator: that is how a cell holds a literal pipe.
			pieces = node.value.split(separator);
		}
		if (!pieces || pieces.length === 1) {
			return {
				...scope,
				contents: fold(scope.contents, node),
				cell: fold(scope.cell!, node),
				position,
			};
		}
		const cells = scope.cells!.slice();
		let cell = scope.cell!;
		pieces.forEach((value, i) => {
			if (i > 0) {
				cells.push(cell);
				cell = clone(this.initial);
			}
			if (value) {
				cell = fold(cell, {...node, type: "text", value} as TextNode);
			}
		});
		const whole = {...node, type: "text", value: node.value} as TextNode;
		return {
			...scope,
			contents: fold(scope.contents, whole),
			cells,
			cell,
			position,
		};
	}

	closeGroup(scope: GroupScope, node: BoundaryNode | NewlineNode): GroupScope {
		return {
			...scope,
			close: node.type === "boundary" ? node : undefined,
			position: {
				start: scope.position.start,
				end: node.type === "boundary" ? node.position.end : node.position.start,
			},
		};
	}

	interpretGroup(scope: GroupScope, parent: Scope): InlineScope {
		if (parent.type !== "inline") {
			throw new Error("Invalid scope");
		}
		return {
			...parent,
			groups: parent.groups.concat(scope),
			position: {start: parent.position.start, end: scope.position.end},
		};
	}

	interpretInline(scope: InlineScope, parent: Scope): GroupScope | LineScope {
		if (parent.type !== "group" && parent.type !== "line") {
			throw new Error("Invalid scope");
		}
		const rule = this.getRule(scope.name, scope.path) || this.defaultRule;
		const contents = mapValues(this.initial, (_, key) => {
			return rule.outputs[key].inline.call(
				rule,
				scope,
				parent as GroupScope | LineScope,
			);
		});
		if (parent.type === "line" && parent.cell) {
			// A tag sits wholly inside one cell: fold it there too.
			const within = {...parent, contents: parent.cell};
			parent = {
				...parent,
				cell: mapValues(this.initial, (_, key) => {
					return rule.outputs[key].inline.call(rule, scope, within);
				}),
			};
		}
		if (parent.type === "line" && parent.rest) {
			const within = {...parent, contents: parent.rest};
			parent = {
				...parent,
				rest: mapValues(this.initial, (_, key) => {
					return rule.outputs[key].inline.call(rule, scope, within);
				}),
			};
		}
		if (parent.type === "line" && parent.taggable) {
			parent = {...parent, taggable: false, inline: scope};
			// Only a `line` slot reads the rest apart, so other lines skip the work.
			if (
				!parent.separator && hasLineSlot(this.getRule(parent.name, parent.path))
			) {
				parent.rest = clone(this.initial);
			}
		}
		return {
			...parent,
			contents,
			position: {start: parent.position.start, end: scope.position.end},
		};
	}

	// TODO: return [LineScope, Scope[]] tuple instead of relying on mutations
	updateBlockScopes(
		line: LineScope,
		scopes: Scope[],
		tag?: TagNode,
	): LineScope {
		let scope = scopes.pop()!;
		while (scopes.length) {
			if (scope.type !== "block") {
				throw new Error("Invalid scope");
			}
			const name = (scope.line && scope.line.name) || scope.name;
			const rule = this.getRule(name, scope.path);
			scope = {
				...scope,
				collection: rule && rule.collect(tag && tag.name, scope.collection),
			};
			// Keep this block open unless the incoming tag terminates it (closing) or
			// terminates an ancestor below it (descendant-unwind): a self-delimiting
			// child like \- closes when its enclosing block does, without naming it.
			if (
				isCollecting(scope.collection) &&
				(scope.collection === "closing" || !this[_terminatesBelow](scopes, tag))
			) {
				break;
			}
			scope = this.interpretBlock(scope) as BlockScope;
			const parent = scopes.pop()!;
			scope = this.interpretLine(scope, parent);
		}
		scopes.push(scope);
		const path = scope.type === "block" && scope.name
			? scope.path.concat(scope.name)
			: scope.path;
		line = {...line, path, name: tag && tag.name, tag};
		// A block whose rule declares a separator owns its lines: each is split
		// into cells, and a tag that leads one is an ordinary inline tag in its
		// first cell. Only the block's own closer still acts as a line tag.
		const separator =
			scope.type === "block" &&
			scope.collection === "collecting"
				? this.getRule(scope.name, scope.path)?.separator
				: undefined;
		if (separator) {
			line = {
				...line,
				name: undefined,
				tag: undefined,
				separator,
				cells: [],
				cell: clone(this.initial),
			};
		}
		const buffer = line.buffer;
		if (buffer) {
			line = {...line, buffer: undefined};
			line = this.interpretLiteral(buffer, line) as LineScope;
		}
		return line;
	}

	closeLine(line: LineScope, node: NewlineNode): LineScope {
		const buffer = line.buffer;
		if (buffer) {
			line = {...line, buffer: undefined};
			line = this.interpretLiteral(buffer, line) as LineScope;
		}
		return this.interpretLiteral(node, line) as LineScope;
	}

	interpretLine(
		scope: LineScope | BlockScope,
		parent: Scope,
	): BlockScope | RootScope {
		if (parent.type !== "block" && parent.type !== "root") {
			throw new Error("Invalid scope");
		}

		let container: BlockScope | RootScope = {
			...parent,
			position: {start: parent.position.start, end: scope.position.end},
		};

		// A block's delimiter lines (its \begin and \end) contribute nothing to its
		// content; the framework gates them via the collection phase, so no rule
		// needs to recognize a sentinel.
		if (container.type === "block" && isBoundary(container.collection)) {
			return container;
		} else if (container.type === "root" && container.ended) {
			return container;
		}

		const buffer = container.buffer;
		container = {...container, buffer: scope};
		if (!buffer) {
			return container;
		}

		if (container.type === "root" && !container.ended) {
			const rule = this.getRule(scope.name, scope.path) || this.defaultRule;
			container = {...container, ended: rule.endOutput};
		}

		const rule =
			(buffer.type === "line" && this.getRule(buffer.name, buffer.path)) ||
			(container.type === "block" &&
				this.getRule(container.name, container.path)) ||
			this.defaultRule;

		return {
			...container,
			contents: mapValues(this.initial, (_, key) => {
				return rule.outputs[key].line.call(rule, buffer, container);
			}),
		};
	}

	interpretBlock(scope: BlockScope | RootScope): BlockScope | RootScope {
		const rule =
			(scope.type === "block" && this.getRule(scope.name, scope.path)) ||
			this.defaultRule;
		if (scope.buffer) {
			const buffer = scope.buffer;
			scope = {...scope, buffer: undefined};
			const rule1 =
				(buffer.type === "line" && this.getRule(buffer.name, buffer.path)) ||
				rule;
			scope = {
				...scope,
				contents: mapValues(this.initial, (_, key) => {
					return rule1.outputs[key].line.call(rule1, buffer, scope);
				}),
			};
		}

		return {
			...scope,
			contents: mapValues(this.initial, (_, key) => {
				return rule.outputs[key].block.call(rule, scope);
			}),
		};
	}

	[_completeRule](partialRule: PartialRule, path: string[] = []): Rule {
		let rule = partialRule.name != null
			? this.getRule(partialRule.name, path) || this.defaultRule
			: this.defaultRule;
		rule = cloneRule(rule);
		rule.outputs = mapValues(this.initial, (_, key) =>
			merge({}, noopBuilder, this.defaultRule.outputs[key], rule.outputs[key], partialRule.outputs &&
				partialRule.outputs[key]),
		);

		const names = new Set(
			partialRule.childRules
				? partialRule.childRules.map((rule) => rule.name)
				: [],
		);
		rule.childRules = rule.childRules
			.filter((rule) => !names.has(rule.name))
			.concat((partialRule.childRules || []) as Rule[])
			.map((childRule) => {
				return this[_completeRule](
					childRule,
					partialRule.name != null ? [...path, partialRule.name] : path,
				);
			});
		return merge(rule, omit(partialRule, ["outputs", "childRules"]));
	}

	[_createRuleCache](rules: Rule[]): RuleCache {
		const ruleCache: RuleCache = {};
		for (const rule of rules) {
			if (rule.name != null) {
				const childCache = this[_createRuleCache](rule.childRules);
				const value = {rule, childCache};
				ruleCache[rule.name] = value;
				for (const alias of rule.aliases) {
					ruleCache[alias] = value;
				}
			}
		}
		return ruleCache;
	}

	[_updateRuleCache](rules: PartialRule[]): void {
		const names = new Set(rules.map((rule) => rule.name));
		this[_rules] = this[_rules]
			.filter((rule) => !names.has(rule.name))
			.concat(rules as Rule[])
			.map((rule) => this[_completeRule](rule));
		merge(this[_ruleCache], this[_createRuleCache](this[_rules]));
	}

	// At end of input, close every still-open scope into its parent so the
	// document reduces to the single root scope. This mirrors the per-token
	// unwinds (a newline closing inlines/groups, a "}" closing a group) but runs
	// all the way up regardless of what is left open. Mutates `scopes` in place.
	[_finalize](scopes: Scope[], end: Point): void {
		let scope = scopes.pop()!;
		while (scopes.length && scope.type !== "root") {
			scope = {...scope, position: {start: scope.position.start, end}};
			switch (scope.type) {
				case "group": {
					const parent = scopes.pop()!;
					scope = this.interpretGroup(scope, parent);
					break;
				}
				case "inline": {
					const parent = scopes.pop()!;
					scope = this.interpretInline(scope, parent);
					break;
				}
				case "line": {
					const buffer = scope.buffer;
					if (buffer) {
						scope = {...scope, buffer: undefined};
						scope = this.interpretLiteral(buffer, scope) as LineScope;
					}
					const parent = scope.name ? this.createBlock(scope) : scopes.pop()!;
					scope = this.interpretLine(scope, parent);
					break;
				}
				case "block": {
					const parent = scopes.pop()!;
					scope = this.interpretBlock(scope) as BlockScope;
					scope = this.interpretLine(scope, parent);
					break;
				}
			}
		}
		if (scope.type !== "root") {
			throw new Error("Invalid scope");
		}
		scope = {...scope, position: {start: scope.position.start, end}};
		scope = this.interpretBlock(scope);
		scopes.push(scope);
	}

	// Does the incoming tag terminate (gate-and-close, or close) some block deeper
	// on the stack? If so, the block being unwound is a descendant of it and must
	// close even if it would otherwise keep collecting. This is what lets a
	// self-delimiting child (\-) close when its enclosing block (\end) closes,
	// without the child rule hard-coding the closer's name.
	[_terminatesBelow](scopes: Scope[], tag?: TagNode): boolean {
		if (!tag) {
			return false;
		}
		for (let i = scopes.length - 1; i >= 0; i--) {
			const scope = scopes[i];
			if (scope.type !== "block") {
				continue;
			}
			const name = (scope.line && scope.line.name) || scope.name;
			const rule = this.getRule(name, scope.path);
			const phase = rule && rule.collect(tag.name, scope.collection);
			// Only a paired closer (→ "closing", e.g. \end gating its block) unwinds
			// descendants. A self-sibling close (→ "closed", e.g. the next \-) is
			// scoped to its own list and must not reach across an enclosing block.
			if (phase === "closing") {
				return true;
			}
		}
		return false;
	}
}

// ======================================================================
// RULE DEFINITION
// ======================================================================

// A group's value in each output, ready for a slot fn to read. Strings are
// trimmed; array outputs trim via their registered kind. `raw` says how the
// group was written: true between pipes, where the text is taken as written,
// and false between braces, for a line, a block, a cell, or a missing group.
export interface GroupView {
	[output: string]: any;
	readonly raw: boolean;
}

// The groups a rule renders. `g[0]`, `g[1]`, … are positional (inline) groups;
// `g.body` is the primary group — the last positional group for an inline rule,
// the rest of the line for a tag that leads one, or the accumulated content for
// a block or a line with no tag of its own.
export interface Groups {
	readonly [i: number]: GroupView;
	readonly length: number;
	readonly body: GroupView;
	// The block opener line (e.g. a `\section`'s heading); empty otherwise.
	readonly head: GroupView;
}

// A slot returns this scope's contribution for one output; the framework folds
// it into the parent. Returning the output's empty value contributes nothing.
export type Slot = (g: Groups, scope: Scope) => any;
export type LiteralSlot = (node: LiteralNode, scope: Scope) => any;

export interface OutputSlots {
	literal?: LiteralSlot;
	inline?: Slot;
	line?: Slot;
	block?: Slot;
}

// How a rule delimits a multi-line block (lifetime). `opens` is the paired case
// (the opener names its closer); `self` is the self-delimiting case: it closes on
// the next same-`family` tag of rank ≤ its own (family defaults to the rule's
// name, so `\-` just closes on the next `\-`). `heading: true` gates the opener
// line (so it becomes g.head, e.g. `\section`'s title) instead of body content.
export type Delimiting =
	{opens: {close: string}} |
	{self: {rank: number; family?: string; heading?: boolean}};

export interface RuleSpec {
	name?: string;
	aliases?: string[];
	outputs?: {[output: string]: OutputSlots};
	childRules?: PartialRule[];
	// Identity: render this block through the rule named here (replaces getBlockName).
	delegate?: string | ((g: Groups) => string);
	// Lifetime: how this rule delimits a block (replaces collect).
	delimiting?: Delimiting;
	// For a block rule: split each of the block's lines into cells at this
	// character. The `line` slot then receives the cells as g[0], g[1], ….
	separator?: string;
}

// How an output folds contributions, plus its empty and group-trim. Defaults to
// string concatenation; array outputs (e.g. `elements`) register their own.
export interface OutputKind {
	empty: any;
	combine(parent: any, contribution: any): any;
	trim(value: any): any;
}

const stringKind: OutputKind = {
	empty: "",
	combine: (parent, contribution) => (parent ?? "") + (contribution ?? ""),
	trim: (value) => (typeof value === "string" ? value.trim() : value),
};

const kinds: {[output: string]: OutputKind} = {};

export function defineOutput(output: string, kind: OutputKind): void {
	kinds[output] = kind;
}

// Self-delimiting rules by name, so a self rule's `collect` can ask whether an
// incoming tag is a same-family peer/ancestor (rank ≤ its own) that closes it.
const selfRules: {[name: string]: {family: string; rank: number}} = {};

function kindOf(output: string): OutputKind {
	return kinds[output] || stringKind;
}

// An absent group answers each output with that output's empty value. The
// outputs are the ones interpreters have declared an initial value for; each
// is read through its kind when asked, since defineOutput can run later.
const EMPTY: GroupView = {raw: false};

function declareEmpty(output: string): void {
	if (!(output in EMPTY)) {
		Object.defineProperty(EMPTY, output, {
			enumerable: true,
			get: () => kindOf(output).empty,
		});
	}
}

declareEmpty("text");

function viewOf(contents: Record<string, any>, raw = false): GroupView {
	const view: {[output: string]: any} = {};
	for (const output of Object.keys(contents)) {
		view[output] = kindOf(output).trim(contents[output]);
	}

	view.raw = raw;
	return view as GroupView;
}

// A group written between pipes was taken as written; one between braces was
// interpreted.
function groupViewOf(group: GroupScope): GroupView {
	return viewOf(group.contents, group.open.value !== "{");
}

export function groupsOf(scope: Scope): Groups {
	const g: {
		[k: string]: any;
		length: number;
		body: GroupView;
		head: GroupView;
	} = {
		length: 0,
		body: EMPTY,
		head: EMPTY,
	};
	if (scope.type === "inline") {
		const views = scope.groups.map(groupViewOf);
		g.length = views.length;
		views.forEach((view, i) => (g[i] = view));
		g.body = views.length ? views[views.length - 1] : EMPTY;
	} else {
		g.body = viewOf((scope as {contents: Record<string, any>}).contents);
		// A line of a block with a `separator`: g[i] are its cells, each a group
		// like any other, and g.body is still the whole line.
		if (scope.type === "line" && scope.cells) {
			const views = [...scope.cells, scope.cell!].map((cell) => viewOf(cell));
			g.length = views.length;
			views.forEach((view, i) => (g[i] = view));
		}
		const line = (scope as {line?: {contents: Record<string, any>}}).line;
		if (line) {
			g.head = viewOf(line.contents);
		}
	}
	return g as Groups;
}

// Groups as seen by the `line` slot of the tag that leads the line: g[i] are the
// tag's own groups and g.body is the rest of the line, without them. The whole
// line, with whatever the tag's `inline` slot made of its groups, is
// groupsOf(line).body.
function lineGroupsOf(line: LineScope): Groups {
	const views = line.inline!.groups.map(groupViewOf);
	const g: {
		[k: string]: any;
		length: number;
		body: GroupView;
		head: GroupView;
	} = {
		length: views.length,
		body: viewOf(line.rest!),
		head: EMPTY,
	};
	views.forEach((view, i) => (g[i] = view));
	return g as Groups;
}

// Groups as seen by a block opener's `delegate`: g[i] are the opener tag's own
// groups and g.body is the opener line's content, so `\begin blockquote` (line
// text) and `\begin{blockquote}` (first group) both resolve to "blockquote".
// Mirrors the old getBlockName.
function openerGroupsOf(line: LineScope): Groups {
	const g: {[k: string]: any; length: number; body: GroupView} = {
		length: 0,
		body: viewOf(line.contents),
	};
	if (line.inline) {
		const views = line.inline.groups.map(groupViewOf);
		g.length = views.length;
		views.forEach((view, i) => (g[i] = view));
	}
	return g as Groups;
}

// Compile the ergonomic (slot × output) spec down to the engine's OutputBuilder.
// inline/line fold their contribution into the parent via the output's kind;
// block produces the block's own contents; literal folds a raw node. A slot may
// read the scope as its second argument for look-behind (e.g. caption's `revised`).
export function defineRule(spec: RuleSpec): PartialRule {
	const outputs: Record<string, Partial<OutputBuilder<any>>> = {};
	for (const output of Object.keys(spec.outputs || {})) {
		const slots = spec.outputs![output];
		const builder: Partial<OutputBuilder<any>> = {};
		if (slots.literal) {
			const fn = slots.literal;
			builder.literal = (node, parent) => {
				const kind = kindOf(output);
				return kind.combine(
					parent.contents[output],
					fn(node, parent) ?? kind.empty,
				);
			};
		}
		if (slots.inline) {
			const fn = slots.inline;
			builder.inline = (scope, parent) => {
				const kind = kindOf(output);
				return kind.combine(
					parent.contents[output],
					fn(groupsOf(scope), scope) ?? kind.empty,
				);
			};
		}
		if (slots.line) {
			const fn = slots.line;
			builder.line = function (scope, parent) {
				const kind = kindOf(output);
				// A rule's `line` slot also renders lines that are not its own: a
				// container's child lines, and every line for a default rule. Only the
				// tag that leads the line takes the line's groups.
				const leads =
					spec.name != null &&
					scope.type === "line" &&
					scope.rest != null &&
					(scope.name === this.name || this.aliases.includes(scope.name!));
				const g = leads ? lineGroupsOf(scope) : groupsOf(scope);
				return kind.combine(
					parent.contents[output],
					fn(g, scope) ?? kind.empty,
				);
			};
			lineSlots.add(builder.line);
		}
		if (slots.block) {
			const fn = slots.block;
			builder.block = (scope) =>
				fn(groupsOf(scope), scope) ?? kindOf(output).empty;
		}
		outputs[output] = builder;
	}
	const rule: PartialRule = {outputs};
	if (spec.name != null) {
		rule.name = spec.name;
	}
	if (spec.aliases) {
		rule.aliases = spec.aliases;
	}
	if (spec.childRules) {
		rule.childRules = spec.childRules;
	}
	if (spec.separator != null) {
		if (
			Array.from(spec.separator).length !== 1 ||
			/\s|[\\{}]/.test(spec.separator)
		) {
			throw new Error(
				`A separator is one character other than whitespace, "\\", "{" or "}"; got ${JSON.stringify(spec.separator)}`,
			);
		}
		rule.separator = spec.separator;
	}
	// delegate → getBlockName: name the rule this block renders through.
	if (spec.delegate != null) {
		const delegate = spec.delegate;
		rule.getBlockName = (line) =>
			typeof delegate === "function"
				? delegate(openerGroupsOf(line))
				: delegate;
	}
	// delimiting → collect: synthesize the phase machine.
	if (spec.delimiting && "opens" in spec.delimiting) {
		// Paired (\begin/\end): open, collect, gate-and-close on the named closer.
		const close = spec.delimiting.opens.close;
		rule.collect = (name, collection) => {
			if (collection == null) {
				return "opening";
			} else if (collection === "closing") {
				return "closed";
			} else if (name === close) {
				return "closing";
			}
			return "collecting";
		};
	} else if (spec.delimiting && "self" in spec.delimiting) {
		// Self-delimiting (\section, \-): close on the next same-family tag of rank
		// ≤ mine. The enclosing block's closer is handled by the framework's
		// descendant-unwind, not here. `heading` gates the opener line as g.head.
		const self = spec.delimiting.self;
		const family = self.family ?? (spec.name as string);
		const rank = self.rank;
		const heading = self.heading ?? false;
		if (spec.name != null) {
			selfRules[spec.name] = {family, rank};
		}
		rule.collect = (name, collection) => {
			if (heading && collection == null) {
				return "opening";
			}
			const incoming = name != null ? selfRules[name] : undefined;
			if (incoming && incoming.family === family && incoming.rank <= rank) {
				return "closed";
			}
			return "collecting";
		};
	}
	return rule;
}
