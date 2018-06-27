import { ContentToken, GroupToken, TagToken, Token } from "./types";

export function createImplicitTag(
  tagName: string,
  groups: GroupToken[],
  refToken: Token,
): TagToken {
  return {
    type: "tag",
    name: tagName,
    text: refToken.text,
    implicit: true,
    groups,
    position: refToken.position,
  };
}

function getRawContents(contents: ContentToken[]): string {
  return contents
    .map((token) => {
      if (token.type === "text") {
        return token.text;
      } else if (token.type === "tag") {
        return token.text + token.groups.map((group) => group.text).join("");
      }
      const neverToken: never = token;
      throw new Error("non-exhaustive match");
    })
    .join("");
}

export function createImplicitGroup(contents: ContentToken[]): GroupToken {
  if (!contents.length) {
    throw new Error("passed empty array into createImplicitGroup");
  }
  const start = contents[0].position.start;
  const end = contents[contents.length - 1].position.end;
  const text = getRawContents(contents);
  return {
    type: "group",
    text,
    position: { start, end },
    contents,
    rawContents: text,
    implicit: true,
  };
}
