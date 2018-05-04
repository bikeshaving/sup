import CodeMirror from "codemirror";

const tagRe = /\\([\s\\{}`]|[^\s\\{}`]+)/;
const backtickGroupRe = /(`+)([^`]+\1`*)?/;
CodeMirror.defineMode("sup", () => {
  return {
    // NOTE: we can’t close backticks automatically b/c CodeMirror prevents pairs with the same opening and closing character from closing when the cursor is immediately after a word.
    // https://github.com/codemirror/CodeMirror/issues/5058
    closeBrackets: "{}",
    startState() {
      return {
        backticks: 0,
      };
    },
    token(stream, state) {
      if (state.backticks) {
        const re = new RegExp("`".repeat(state.backticks) + "`*");
        const close = stream.match(re);
        if (close) {
          stream.backUp(1);
          state.backticks = 0;
        }
        stream.next();
        return "string";
      }
      if (stream.match(tagRe)) {
        // NOTE: "def" makes more sense than "tag"
        return "def";
      }
      const backtickGroup = stream.match(backtickGroupRe);
      if (backtickGroup != null) {
        if (backtickGroup[2] == null) {
          state.backticks = backtickGroup[1].length;
        }
        return "string";
      }
      stream.next();
      return null;
    },
  };
});

CodeMirror.defineMIME("text/x-sup", "sup");
