import {
  clone,
  cloneDeep,
  cloneDeepWith,
  mapValues,
  merge,
  omit,
} from "lodash";
import {
  AbstractInterpreter,
  BlockNode,
  ErrorNode,
  GroupNode,
  LineNode,
  Node,
  OutputBuilder,
  ParseOptions,
  ParseState,
  PartialRule,
  Point,
  Rule,
  RuleState,
  TagNode,
  LiteralNode,
} from "./types";
export * from "./types";

import Scope from "./scope";
import Cursor from "./cursor";

const initialPoint: Point = {
  offset: 0,
  line: 1,
  column: 1,
};

const initialLine: LineNode = {
  type: "line",
  children: [],
  data: {},
  position: {
    start: clone(initialPoint),
    end: clone(initialPoint),
  },
};

const initialRoot: BlockNode = {
  type: "block",
  children: [],
  data: {},
  position: {
    start: clone(initialPoint),
    end: clone(initialPoint),
  },
};

const initialState: ParseState = {
  point: clone(initialPoint),
  root: cloneDeep(initialRoot),
  errors: [],
  partial: undefined,
  lineTagPath: undefined,
  escape: "",
  sol: true,
  midline: false,
  scope: new Scope({ path: [], type: "block" as "block" }),
};

function getNode(root: BlockNode, path: number[]): Node {
  let node: Node | undefined = root;
  for (const p of path) {
    node = node.children && node.children[p];
    if (node == null) {
      throw new Error(`Node not found for path [${path.join(", ")}]`);
    }
  }
  return node;
}

function cloneRule(rule: Rule): Rule {
  return cloneDeepWith(rule, (value) => {
    if (value instanceof Interpreter) {
      return value;
    }
  });
}

interface RuleCache {
  [name: string]: {
    rule: Rule;
    childCache: RuleCache;
  };
}

const noopBuilder: OutputBuilder<undefined, undefined> = {
  text: () => undefined,
  tag: () => undefined,
  line: () => undefined,
  block: () => undefined,
  join: () => undefined,
};

const textBuilder: OutputBuilder<string, string> = {
  truncate: "aroundMain",
  tag(node) {
    if (node.children.length === 0) {
      return "";
    }
    return node.children[node.children.length - 1].data.text.trim();
  },
  text(node) {
    if (node.type !== "text") {
      return "";
    }
    return node.value;
  },
  line(node) {
    const text = node.data.text.trim();
    return text && text + "\n";
  },
  block(node) {
    return node.data.text;
  },
  join(a, b) {
    return a + b;
  },
};

export class Interpreter implements AbstractInterpreter {
  public initial = { text: "" };
  public defaultRule: Rule = {
    interpreter: this,
    childRules: [],
    aliases: [],
    // TODO: this type not detected by eslint
    /* eslint-disable-next-line no-unused-vars */
    consume(this: Rule) {
      return this.type === "begin";
    },
    outputs: {
      text: textBuilder,
    },
    type: "default",
  };
  public rootRule: Rule = this.defaultRule;
  protected rules: Rule[] = [];
  protected ruleCache: RuleCache = {};
  protected readonly initialState: RuleState = {
    path: [],
    data: {},
    truncate: undefined,
  };

  constructor(ruleExtensions: any[] = []) {
    ruleExtensions.forEach((re) => this.extend(re));
  }

  public extend({
    initial = {},
    defaultRule = {},
    rootRule = {},
    rules = [],
  }): void {
    merge(this.initial, initial);
    this.defaultRule = this.completeRule(defaultRule);
    this.rootRule = this.completeRule(rootRule);
    this.updateRuleCache(rules);
  }

  public getRule(name: string, path: string[]): Rule | undefined {
    let ruleCache = this.ruleCache;
    for (const parent of path) {
      const childCache = ruleCache[parent] && ruleCache[parent].childCache;
      ruleCache = { ...ruleCache, ...childCache };
    }
    return ruleCache[name] && ruleCache[name].rule;
  }

  public parse(
    input: string,
    state: ParseState = initialState,
    options?: Partial<ParseOptions>,
  ): ParseState {
    state = cloneDeep(state);
    const cursor = new Cursor(input, state.point);
    const defaultParseOptions: ParseOptions = { eof: true };
    options = Object.assign({}, defaultParseOptions, options) as ParseOptions;
    if (state.partial) {
      switch (state.partial.type) {
        case "tag": {
          this.readTag(cursor, state);
          break;
        }
        case "escape": {
          if (state.escape) {
            this.readEscape(cursor, state);
          } else {
            this.readEscapeStart(cursor, state);
          }
          break;
        }
      }
    }
    while (!cursor.done()) {
      if (state.escape) {
        this.readEscape(cursor, state);
        continue;
      } else if (state.sol) {
        this.startLine(cursor, state);
      }
      const ch = cursor.peek() as string;
      switch (ch) {
        case "\\": {
          this.readTag(cursor, state);
          break;
        }
        case "{": {
          this.readGroupStart(cursor, state);
          break;
        }
        case "}": {
          this.readGroupEnd(cursor, state);
          break;
        }
        case "|": {
          this.readEscapeStart(cursor, state);
          break;
        }
        case "\r":
        case "\n": {
          this.readNewline(cursor, state);
          break;
        }
        default: {
          this.readText(cursor, state);
          break;
        }
      }
    }
    if (options.eof) {
      while (state.scope.parent) {
        if (state.scope.get("type") !== "tag") {
          const current = getNode(state.root, state.scope.get("path"));
          current.position.end = clone(cursor.point);
          // } else {
          // TODO: call rule for tag and append to output
        }
        state.scope = state.scope.parent;
      }
      state.root.position.end = clone(cursor.point);
    }
    return state;
  }

  public interpret(text: string, state?: RuleState): Record<string, any> {
    const parseResult = this.parse(text);
    state = {
      ...state,
      ...this.initialState,
      data: mapValues(this.initial, () => ({})),
    };
    const scope = new Scope(state);
    const data = this.interpretRoot(parseResult.root, scope);
    return {
      ...data,
      errors: parseResult.errors.concat(data.errors || []),
    };
  }

  public join(rule: Rule, data, data1) {
    return mapValues(data, (output, key) => {
      const builder = rule.outputs[key];
      return builder.join.call(rule, data[key], data1[key]);
    });
  }

  protected startLine(cursor: Cursor, state: ParseState): void {
    const line = cloneDeep(initialLine);
    line.position.start = clone(cursor.point);
    line.position.end = clone(cursor.point);
    state.root.children.push(line);
    state.scope = state.scope.createChildScope(({ path }) => ({
      path: path.concat(state.root.children.length - 1),
      type: "line",
    }));
    state.sol = false;
  }

  nameRegExp = /([^\s\\{}|]+)/g;
  protected readTag(cursor: Cursor, state: ParseState): void {
    let start = clone(cursor.point);
    let name = "";
    if (state.partial) {
      start = state.partial.start;
      name = state.partial.value;
      state.partial = undefined;
    } else {
      if (state.scope.get("type") === "tag") {
        if (state.scope.parent == null) {
          throw new Error("Invalid scope");
        }
        state.scope = state.scope.parent;
        // TODO: call rule for tag and append to output
      }
      cursor.next();
    }
    name += cursor.consumeWhile(this.nameRegExp);
    if (cursor.done()) {
      state.partial = {
        type: "tag",
        start,
        value: name,
      };
      return;
    }
    const escape = !name;
    name = name || cursor.next();
    const end = clone(cursor.point);
    const tag: TagNode = {
      type: "tag",
      position: { start, end },
      name,
      children: [],
    };
    if (escape) {
      tag.escape = true;
    }
    const current = getNode(state.root, state.scope.get("path")) as
      | LineNode
      | GroupNode;
    current.children.push(tag);
    state.scope = state.scope.createChildScope(({ path }) => ({
      path: path.concat(current.children.length - 1),
      type: "tag",
    }));
    if (!state.midline) {
      (current as LineNode).name = name;
      (current as LineNode).tag = tag;
      state.lineTagPath = state.scope.get("path");
    }
    state.midline = true;
  }

  protected readGroupStart(cursor: Cursor, state: ParseState): void {
    state.midline = true;
    const start = clone(cursor.point);
    const value = cursor.next();
    if (state.scope.get("type") === "tag") {
      const group: GroupNode = {
        type: "group",
        children: [],
        position: { start, end: start },
        data: {},
      };
      const tag = getNode(state.root, state.scope.get("path")) as TagNode;
      tag.children.push(group);
      state.scope = state.scope.createChildScope(({ path }) => ({
        path: path.concat(tag.children.length - 1),
        type: "group",
      }));
    } else {
      const current = getNode(state.root, state.scope.get("path")) as
        | LineNode
        | GroupNode;
      const error: ErrorNode = {
        type: "error",
        value,
        position: { start, end: clone(cursor.point) },
      };
      current.children.push(error);
      state.errors.push({
        message: 'Unexpected "{"',
        position: { start, end: clone(cursor.point) },
      });
    }
  }

  protected readGroupEnd(cursor: Cursor, state: ParseState): void {
    state.midline = true;
    if (state.scope.get("type") === "tag") {
      if (state.scope.parent == null) {
        throw new Error("Invalid scope");
      }
      state.scope = state.scope.parent;
      // TODO: call rule for tag and append to output
    }
    const start = clone(cursor.point);
    const value = cursor.next();
    if (state.scope.get("type") === "group") {
      const group = getNode(state.root, state.scope.get("path")) as GroupNode;
      group.position.end = clone(cursor.point);
      if (state.scope.parent == null) {
        throw new Error("Invalid scope");
      }
      state.scope = state.scope.parent;
    } else {
      const current = getNode(state.root, state.scope.get("path")) as
        | LineNode
        | GroupNode;
      const error: ErrorNode = {
        type: "error",
        value,
        position: { start, end: clone(cursor.point) },
      };
      current.children.push(error);
      state.errors.push({
        message: 'Unexpected "}"',
        position: { start, end: clone(cursor.point) },
      });
    }
  }

  protected readEscapeStart(cursor: Cursor, state: ParseState): void {
    state.midline = true;
    let start = clone(cursor.point);
    let escape = "";
    if (state.partial) {
      start = state.partial.start;
      escape = state.partial.value;
      state.partial = undefined;
    }
    escape += cursor.consumeWhile("|");
    if (cursor.done()) {
      state.partial = {
        type: "escape",
        start,
        value: escape,
      };
      return;
    }
    if (state.scope.get("type") === "tag") {
      state.escape = escape;
      const group: GroupNode = {
        type: "group",
        escape: true,
        children: [
          {
            type: "text",
            value: "",
            position: { start: clone(cursor.point), end: clone(cursor.point) },
          },
        ],
        position: { start, end: start },
        data: {},
      };
      const tag = getNode(state.root, state.scope.get("path")) as TagNode;
      tag.children.push(group);
      state.scope = state.scope.createChildScope(({ path }) => ({
        path: path.concat(tag.children.length - 1),
        type: "group",
      }));
    } else {
      const error: ErrorNode = {
        type: "error",
        value: escape,
        position: { start, end: clone(cursor.point) },
      };
      const current = getNode(state.root, state.scope.get("path")) as
        | LineNode
        | GroupNode;
      current.children.push(error);
      state.errors.push({
        message: `Unexpected "${escape}"`,
        position: { start, end: clone(cursor.point) },
      });
    }
  }

  protected readEscape(cursor: Cursor, state: ParseState): void {
    if (state.scope.get("type") !== "group") {
      throw new Error("In escape mode but not in group");
    }
    const group = getNode(state.root, state.scope.get("path")) as GroupNode;
    const buffer = group.children[group.children.length - 1];
    if (!buffer || buffer.type !== "text") {
      throw new Error("In escape mode but buffer is not text");
    }
    let escape1 = "";
    if (state.partial) {
      escape1 = state.partial.value;
      state.partial = undefined;
    }
    while (!cursor.done()) {
      escape1 += cursor.consumeWhile("|");
      if (cursor.done()) {
        state.partial = {
          type: "escape",
          // NOTE: unused but included for typechecking
          start: clone(cursor.point),
          value: escape1,
        };
        break;
      }
      if (escape1.length >= state.escape.length) {
        state.escape = "";
        group.position.end = clone(cursor.point);
        if (state.scope.parent == null) {
          throw new Error("Invalid scope");
        }
        state.scope = state.scope.parent;
        break;
      } else {
        buffer.value += escape1;
        buffer.position.end = clone(cursor.point);
      }
      buffer.value += cursor.consumeUntil("|");
      buffer.position.end = clone(cursor.point);
      escape1 = "";
    }
  }

  protected readNewline(cursor: Cursor, state: ParseState): void {
    const start = clone(cursor.point);
    let value = cursor.next();
    if (value === "\r" && cursor.peek() === "\n") {
      value += cursor.next();
    }
    while (state.scope.parent != null) {
      const current = getNode(state.root, state.scope.get("path"));
      switch (current.type) {
        case "line": {
          current.children.push({
            type: "newline",
            value,
            position: { start, end: clone(cursor.point) },
          });
        }
        // fallthrough
        case "group": {
          current.position.end = clone(cursor.point);
          break;
        }
        // case: "tag" {
        // TODO: call rule for line and append to output
        // TODO: call rule for tag and append to output
        // }
      }
      state.scope = state.scope.parent;
    }
    state.sol = true;
    state.midline = false;
    state.lineTagPath = undefined;
  }

  protected readText(cursor: Cursor, state: ParseState): void {
    const start = clone(cursor.point);
    const value = cursor.next();
    const end = clone(cursor.point);
    if (state.scope.get("type") === "tag") {
      if (state.scope.parent == null) {
        throw new Error("Invalid scope");
      }
      state.scope = state.scope.parent;
      // TODO: call rule for tag and append to output
    }
    const current = getNode(state.root, state.scope.get("path")) as
      | LineNode
      | GroupNode;
    let buffer = current.children[current.children.length - 1];
    if (buffer == null || buffer.type !== "text") {
      buffer = {
        type: "text",
        value,
        position: {
          start,
          end,
        },
      };
      current.children.push(buffer);
    } else {
      buffer.value += value;
      buffer.position.end = end;
    }
    state.midline = state.midline || !!value.trim();
  }

  protected completeRule(partialRule: PartialRule, path: string[] = []): Rule {
    const rule = cloneRule(
      (partialRule.name && this.getRule(partialRule.name, path)) ||
        this.defaultRule,
    );
    rule.outputs = mapValues(this.initial, (_, key) =>
      merge(
        {},
        noopBuilder,
        this.defaultRule.outputs[key],
        rule.outputs[key],
        partialRule.outputs && partialRule.outputs[key],
      ),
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
        return this.completeRule(
          childRule,
          partialRule.name != null ? [...path, partialRule.name] : path,
        );
      });
    return merge(rule, omit(partialRule, ["outputs", "childRules"]));
  }

  protected createRuleCache(rules: Rule[]): RuleCache {
    let ruleCache: RuleCache = {};
    for (const rule of rules) {
      if (rule.name != null) {
        const value = {
          rule,
          childCache: this.createRuleCache(rule.childRules),
        };
        ruleCache[rule.name] = value;
        for (const alias of rule.aliases) {
          ruleCache[alias] = value;
        }
      }
    }
    return ruleCache;
  }

  protected updateRuleCache(rules: PartialRule[]): void {
    const names = new Set(rules.map((rule) => rule.name));
    this.rules = this.rules
      .filter((rule) => !names.has(rule.name))
      .concat(rules as Rule[])
      .map((rule) => this.completeRule(rule));
    merge(this.ruleCache, this.createRuleCache(this.rules));
  }

  protected interpretRoot(
    root: BlockNode,
    scope: Scope<RuleState>,
  ): Record<string, any> {
    let lines = root.children;
    let lines1: (LineNode | BlockNode)[] = [];
    let main: number | undefined;
    let prevLine: LineNode | undefined;
    while (lines.length) {
      let nextLine: LineNode;
      [nextLine, ...lines] = lines;
      const nextRule =
        nextLine.name && this.getRule(nextLine.name, scope.get("path"));
      if (prevLine) {
        if (nextRule && nextRule.type === "revision") {
          lines = [prevLine, ...lines];
        } else {
          prevLine = {
            ...prevLine,
            data: this.interpretLine(this.rootRule, prevLine, scope),
            wrapped: true,
          };
          lines1 = [...lines1, prevLine];
        }
      }
      if (nextLine.name) {
        let nextData;
        [nextData, lines] = this.interpretLineAsBlock(
          nextRule || this.defaultRule,
          nextLine,
          lines,
          scope,
        );
        nextLine = { ...nextLine, data: nextData, wrapped: true };
      }
      if (scope.get("truncate") && main == null) {
        main = lines1.length;
      }
      prevLine = nextLine;
    }
    if (prevLine) {
      prevLine = {
        ...prevLine,
        data: this.interpretLine(this.rootRule, prevLine, scope),
        wrapped: true,
      };
      lines1 = [...lines1, prevLine];
    }
    root = {
      ...root,
      data: lines1.reduce((data, line, i) => {
        let data1 = line.data;
        if (main != null && scope.get("truncate")) {
          data1 = mapValues(data1, (output, key) => {
            const truncate = scope.get("truncate")[key];
            if (
              (i < (main as number) &&
                ["beforeMain", "aroundMain"].includes(truncate)) ||
              (i > (main as number) &&
                ["aroundMain", "afterMain"].includes(truncate))
            ) {
              return cloneDeep(this.initial[key]);
            }
            return output;
          });
        }
        return this.join(this.rootRule, data, data1);
      }, this.initial),
    };
    const state = scope.toObject();
    return this.join(
      this.rootRule,
      this.initial,
      mapValues(this.initial, (_, key) => {
        const builder = this.rootRule.outputs[key];
        return builder.block.call(this.rootRule, root, state);
      }),
    );
  }

  protected interpretLineAsBlock(
    rule: Rule,
    line: LineNode,
    lines: LineNode[],
    scope: Scope<RuleState>,
  ): [Record<string, any>, LineNode[]] {
    const childScope = scope.createChildScope((state) => ({
      path: rule.name ? [...state.path, rule.name] : state.path,
      data: undefined,
      localData: undefined,
    }));
    line = {
      ...line,
      data: this.interpretLine(rule, line, childScope),
      wrapped: true,
    };
    let lines1: LineNode[] = [];
    if (rule.type === "revision" && lines.length) {
      let revised: LineNode;
      [revised, ...lines] = lines;
      lines1 = [revised, line];
    } else if (rule.type !== "begin" && rule.type !== "end") {
      lines1 = [line];
    }
    const consume = rule.consume.bind(rule);
    let blockName = line.name;
    if (rule.type === "begin") {
      blockName = this.getBeginName(line);
      const rule1 = blockName
        ? this.getRule(blockName, childScope.get("path"))
        : undefined;
      if (rule1 && rule1.name) {
        childScope.update("path", (path) => [...path, rule1.name as string]);
      }
      rule = rule1 || this.defaultRule;
    }
    childScope.set(
      "data",
      mapValues(this.initial, () => {
        let data: any;
        if (rule.dataType != null) {
          if (rule.dataType === "array") {
            data = [];
          } else if (rule.dataType === "object") {
            data = {};
          } else {
            throw new Error(
              `Unexpected datatype on rule "${rule.name}" of ${rule.dataType}`,
            );
          }
          data.__type__ = rule.dataType;
        }
        return data;
      }),
    );
    let prevLine: LineNode | undefined;
    let consumeResult: any;
    let beginCount = 0;
    while (lines.length) {
      let nextLine: LineNode;
      [nextLine, ...lines] = lines;
      const nextRule = nextLine.name
        ? this.getRule(nextLine.name, childScope.get("path"))
        : undefined;
      consumeResult = consume(nextRule, consumeResult);
      if (
        beginCount === 0 &&
        ((nextRule && nextRule.type === "end") || !consumeResult)
      ) {
        lines = [nextLine, ...lines];
        break;
      } else if (prevLine) {
        if (nextRule && nextRule.type === "revision") {
          lines = [prevLine, ...lines];
        } else {
          prevLine = {
            ...prevLine,
            data: this.interpretLine(rule, prevLine, childScope),
            wrapped: true,
          };
          lines1 = [...lines1, prevLine];
        }
      }
      if (nextLine.name) {
        let nextData;
        [nextData, lines] = this.interpretLineAsBlock(
          nextRule || this.defaultRule,
          nextLine,
          lines,
          childScope,
        );
        nextLine = { ...nextLine, data: nextData, wrapped: true };
      }
      if (nextRule) {
        if (nextRule.type === "begin") {
          beginCount += 1;
        } else if (nextRule.type === "end") {
          beginCount = Math.max(0, beginCount - 1);
        }
      }
      prevLine = nextLine;
    }
    if (prevLine != null) {
      prevLine = {
        ...prevLine,
        data: this.interpretLine(rule, prevLine, childScope),
        wrapped: true,
      };
      lines1 = [...lines1, prevLine];
    }

    const block: BlockNode = {
      type: "block",
      position: {
        start: line.position.start,
        end: lines1.length
          ? lines1[lines1.length - 1].position.end
          : line.position.end,
      },
      children: lines1,
      line,
      name: blockName,
      data: lines1.reduce(
        (data, line1) => this.join(rule, data, line1.data),
        this.initial,
      ),
    };
    let localData = childScope.get("data");
    scope.set("localData", localData);
    const state = scope.toObject();
    const data = this.join(
      rule,
      this.initial,
      mapValues(this.initial, (_, key) => {
        const builder = rule.outputs[key];
        return builder.block.call(rule, block, state);
      }),
    );
    localData = rule.dataType ? localData : data;
    scope.set({
      truncate:
        rule.type === "main" && !state.truncate
          ? mapValues(rule.outputs, (builder) => builder.truncate)
          : state.truncate,
      data:
        rule.type !== "end"
          ? this.updateData(block.name, state.data, localData)
          : state.data,
    });
    return [data, lines];
  }

  protected interpretLine(
    rule: Rule,
    line: LineNode,
    scope: Scope<RuleState>,
  ): Record<string, any> {
    const childScope = scope.createChildScope((state) => ({
      midline: false,
      data: undefined,
      localData: undefined,
      path: rule.name ? [...state.path, rule.name] : state.path,
    }));
    if (!line.wrapped) {
      line = {
        ...line,
        data: this.interpretContents(rule, line, childScope),
      };
    }
    const state = scope.toObject();
    const data = this.join(
      rule,
      this.initial,
      mapValues(this.initial, (_, key) => {
        const builder = rule.outputs[key];
        return builder.line.call(rule, line, state);
      }),
    );
    if (rule.type !== "begin" && rule.type !== "end" && !line.wrapped) {
      scope.set({
        data: this.updateData(line.name, state.data, data),
      });
    }
    return data;
  }

  protected interpretContents(
    rule: Rule,
    parent: LineNode | GroupNode,
    scope: Scope<RuleState>,
  ): Record<string, any> {
    let data = cloneDeep(this.initial);
    for (const node of parent.children) {
      /* istanbul ignore else */
      if (
        node.type === "text" ||
        node.type === "newline" ||
        node.type === "error"
      ) {
        data = this.interpretText(rule, node, data, scope);
      } else if (node.type === "tag") {
        data = this.interpretTag(rule, node, data, scope);
      } else {
        /* eslint-disable-next-line */
        const neverNode: never = node;
        throw new Error("Unexpected node type");
      }
    }
    return data;
  }

  protected interpretText(
    rule: Rule,
    text: LiteralNode,
    data: Record<string, any>,
    scope: Scope<RuleState>,
  ): Record<string, any> {
    const state = scope.toObject();
    data = this.join(
      rule,
      data,
      mapValues(this.initial, (_, key) => {
        const builder = rule.outputs[key];
        return builder.text.call(rule, text, state);
      }),
    );
    scope.update(
      "midline",
      (midline) => (midline || !!text.value.trim()) && text.type !== "newline",
    );
    return data;
  }

  protected interpretTag(
    rule: Rule,
    tag: TagNode,
    data: Record<string, any>,
    scope: Scope<RuleState>,
  ): Record<string, any> {
    const childRule: Rule =
      this.getRule(tag.name, scope.get("path")) || this.defaultRule;
    const childScope = scope.createChildScope((state) => ({
      midline: true,
      path: rule.name != null ? [...state.path, rule.name] : state.path,
    }));
    tag = {
      ...tag,
      children: tag.children.map((group) => ({
        ...group,
        data: this.interpretContents(childRule, group, childScope),
      })),
    };
    const state = scope.toObject();
    data = this.join(
      childRule,
      data,
      mapValues(this.initial, (_, key) => {
        const builder = childRule.outputs[key];
        return builder.tag.call(childRule, tag, state);
      }),
    );
    scope.set({ midline: true });
    return data;
  }

  protected getBeginName(line: LineNode): string | undefined {
    const name =
      (line.tag && line.tag.children[0] && line.tag.children[0].data.text) ||
      line.data.text;
    return name.trim() || undefined;
  }

  protected updateData(
    name: string | undefined,
    data: Record<string, any>,
    localData: Record<string, any>,
  ) {
    return mapValues(data, (output, key) => {
      if (Array.isArray(output)) {
        const pair = name ? [localData[key], name] : [localData[key]];
        const output1: any = [...output, pair];
        output1.__type__ = (output as any).__type__;
        return output1;
      } else if (output == null || !name) {
        return output;
      }
      return {
        ...output,
        [name]: localData[key],
      };
    });
  }
}

const interpreter = new Interpreter();

export function parse(
  input: string,
  state: ParseState = initialState,
  options?: Partial<ParseOptions>,
): ParseState {
  return interpreter.parse(input, state, options);
}
