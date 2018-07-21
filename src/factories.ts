import { ContentToken, GroupToken, TagToken, Token } from "./types";

export function createImplicitTag(
  tagName: string,
  groups: GroupToken[],
  refToken: Token,
): TagToken {
  return {
    type: "tag",
    implicit: true,
    text: refToken.text,
    position: refToken.position,
    name: tagName,
    groups,
  };
}

export function getRawContents(contents: ContentToken[]): string {
  return contents
    .map((token) => {
      /* istanbul ignore else */
      if (token.type === "text") {
        return token.text;
      } else if (token.type === "tag") {
        return token.text + token.groups.map((group) => group.text).join("");
      } else {
        // eslint-disable-next-line
        const neverToken: never = token;
        throw new Error("non-exhaustive match");
      }
    })
    .join("");
}

export function createImplicitGroup(
  contents: ContentToken[],
  outputs?: Record<any, string>,
): GroupToken {
  if (!contents.length) {
    throw new Error("passed empty array into createImplicitGroup");
  }
  const start = contents[0].position.start;
  const end = contents[contents.length - 1].position.end;
  const text = getRawContents(contents);
  return {
    type: "group",
    implicit: true,
    escape: false,
    text,
    position: { start, end },
    contents,
    rawContents: text,
    outputs: outputs || {},
  };
}
