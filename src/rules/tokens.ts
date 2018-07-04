import { omit } from "lodash";
import { ParseError, PartialRule } from "../index";

export const initial = { tokens: [] };

export const defaultRule: PartialRule = {
  outputs: {
    tokens: {
      tag(token) {
        return {
          ...token,
          groups: token.groups.map((group) => {
            group = { ...group, contents: group.outputs.tokens };
            return omit(group, ["outputs"]);
          }),
        };
      },
      text(token) {
        return token;
      },
      block(block) {
        return block.outputs.tokens;
      },
      join(tokens, tokenOrTokens) {
        return tokens.concat(tokenOrTokens);
      },
    },
  },
};
