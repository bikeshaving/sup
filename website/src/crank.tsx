import {createElement} from "@b9g/crank";
import type {Children, Component} from "@b9g/crank";

// The Crank integration: Sup's `elements` output, rendered as Crank elements.
//
// `result.elements` is a tree of strings and `{type, props, children}` nodes.
// That is already the shape of a Crank element, so the bridge is one recursive
// map: look each node's `type` up in a table of components, and create an
// element from it. Nothing is parsed twice and no HTML string is involved —
// which means a tag can render as a real, stateful component.
//
// This module is DOM-free, so the same call renders on the server (to a string)
// and on the client (to live DOM).

export interface SupElement {
  type: string;
  props?: Record<string, any>;
  children?: SupNode[];
}

export type SupNode = string | SupElement;

// A Sup element type maps to an HTML tag name or to a Crank component. The
// component receives the node's `props`, plus its rendered `children`.
export type Components = Record<string, string | Component<any>>;

// How the base rules' element types render by default. Types that are already
// HTML tag names (h1, ol, ul, blockquote, section, code, hr, strong, em) need no
// entry: an unknown type falls through to a host element of the same name.
export const baseComponents: Components = {
  // The three types that no tag names: a plain line, a list item, a caption.
  __line__: "p",
  __item__: "li",
  __caption__: "figcaption",
  caption: "figure",
  strike: "s",
  link: ({url, children}: {url: string; children: Children}) => (
    <a href={url}>{children}</a>
  ),
  image: ({url, description}: {url: string; description?: string}) => (
    <img src={url} alt={description ?? ""} />
  ),
  codeblock: ({
    language,
    children,
  }: {
    language?: string;
    children: Children;
  }) => (
    <pre>
      <code class={language ? `language-${language}` : undefined}>
        {children}
      </code>
    </pre>
  ),
};

// Turn Sup element nodes into Crank children.
export function toCrank(
  nodes: SupNode[] | undefined,
  components: Components = baseComponents,
): Children {
  if (!nodes) {
    return [];
  }
  return nodes.map((node) => {
    if (typeof node === "string") {
      return node;
    }
    const tag = components[node.type] ?? node.type;
    const children = toCrank(node.children, components);
    return createElement(tag as any, node.props ?? null, children);
  });
}

// <Sup elements={result.elements} components={{rating: Rating}} />
//
// `components` is merged over the base table, so a caller only names the types
// it adds or wants to render differently.
export function Sup({
  elements,
  components,
}: {
  elements: SupNode[];
  components?: Components;
}) {
  return toCrank(
    elements,
    components ? {...baseComponents, ...components} : baseComponents,
  );
}
