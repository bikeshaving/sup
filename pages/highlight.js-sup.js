const tagRe = /\\([\s\\{}`]|[^\s\\{}`]+)/;
const backtickGroupRe = /(`+)([^`]+\1`*)?/;

export default function() {
  return {
    case_insensitive: true,
    contains: [
      {
        className: "title",
        begin: tagRe.source,
      },
      {
        className: "string",
        begin: backtickGroupRe.source,
      },
    ],
  };
}
