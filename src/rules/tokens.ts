import { omit } from "lodash";
import { ContentToken, ParseError, PartialRule } from "../types";

export const initial: { tokens: ContentToken[] } = { tokens: [] };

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
      line(tokens) {
        return tokens;
      },
      join(tokens, tokenOrTokens) {
        return tokens.concat(tokenOrTokens);
      },
    },
  },
};
