import { omit } from "lodash";
import { PartialRule } from "../index";

export const initial = { tokens: [] };

export const defaultRule: PartialRule = {
  outputs: {
    tokens: {
      tag(node) {
        return {
          ...node,
          children: node.children.map((group) => {
            group = { ...group, children: group.data.tokens };
            return omit(group, ["data"]);
          }),
        };
      },
      text(node) {
        return node;
      },
      line(line) {
        return line.data.tokens;
      },
      join(tokens, tokenOrTokens) {
        return tokens.concat(tokenOrTokens);
      },
    },
  },
};
