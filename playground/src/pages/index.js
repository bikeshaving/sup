import _ from "lodash";
import React from "react";
import { css } from "react-emotion";
import { Controlled as ReactCodeMirror } from "react-codemirror2";
let CodeMirror = null;
if (typeof window !== "undefined" && typeof window.navigator !== "undefined") {
  CodeMirror = require("codemirror");
  // TODO: create a better closebracket plugin for sup
  require("codemirror/addon/edit/closebrackets");
  require("codemirror/addon/lint/lint");
  require("../../../utils/codemirror-sup");
  require("codemirror/lib/codemirror.css");
  require("codemirror/addon/lint/lint.css");
}
import "normalize.css";
import hljs from "highlight.js";
import "highlight.js/styles/ascetic.css";

hljs.configure({
  tabReplace: "  ",
});
import hljsSup from "../../../utils/highlight.js-sup";
hljs.registerLanguage("sup", hljsSup);

import "./main.css";
import { Interpreter } from "../../../src/index";

const editorStyles = css`
  width: 100%;
  height: 50%;
  border-bottom: 1px solid black;
  @media (min-width: 800px) {
    width: 50%;
    height: 100%;
    border-right: 1px solid black;
    border-bottom: none;
  }
`;

const codeMirrorStyles = css`
  width: 100%;
  height: 100%;

  .CodeMirror {
    font-family: "Inconsolata", monospace;
  }
  .CodeMirror-lines {
    margin: 15px;
    @media (min-width: 800px) {
      margin: 30px;
    }
    overflow: hidden;
  }
`;

class Editor extends React.PureComponent {
  static defaultProps = {
    onChange() {},
    errors: [],
  };

  lint = () => {
    return this.props.errors.map((error) => ({
      message: error.message,
      from: CodeMirror.Pos(error.position.start.line, error.position.start.col),
      to: CodeMirror.Pos(error.position.end.line, error.position.end.col + 1),
    }));
  };

  componentDidMount() {
    this.cm.setSize("100%", "100%");
  }

  handleBeforeChange = (editor, data, value) => {
    this.props.onChange({ value });
  };

  render() {
    return (
      <div className={editorStyles}>
        <ReactCodeMirror
          className={codeMirrorStyles}
          value={this.props.value}
          onBeforeChange={this.handleBeforeChange}
          editorDidMount={(cm) => (this.cm = cm)}
          options={{
            lineNumbers: false,
            lineWrapping: true,
            tabSize: 2,
            mode: "sup",
            autoCloseBrackets: true,
            lint: this.lint,
          }}
        />
      </div>
    );
  }
}

const interpreter = new Interpreter();
import {
  rules,
  defaultRule,
  trim as trimReact,
} from "../../../src/rules/react";
interpreter.extend({ rules, defaultRule, initial: { react: [] } });

class CodeBlock extends React.Component {
  highlight = _.debounce(() => hljs.highlightBlock(this.el), 100);

  componentDidMount() {
    this.highlight();
  }

  componentDidUpdate() {
    this.highlight();
  }

  render() {
    return (
      <pre>
        <code
          ref={(el) => (this.el = el)}
          className={`hljs${
            this.props.language ? ` language-${this.props.language}` : ""
          }`}
          dangerouslySetInnerHTML={{ __html: this.props.children }}
        />
      </pre>
    );
  }
}

interpreter.extend({
  rules: {
    codeblock: {
      react: {
        tag(token) {
          const groups = token.groups;
          if (groups.length === 0) {
            return null;
          }
          let language;
          if (groups.length > 1) {
            language = groups[0].data.text.trim();
          }
          const children = trimReact(groups[groups.length - 1].data.react);
          return (
            <CodeBlock key={token.position.start.offset} language={language}>
              {children}
            </CodeBlock>
          );
        },
        text(token) {
          return token.text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
        },
        line(line) {
          return line.data.react;
        },
      },
    },
  },
});

const previewStyles = css`
  width: 100%;
  height: 50%;
  overflow: auto;
  padding: 15px;
  @media (min-width: 800px) {
    width: 50%;
    height: 100%;
    padding: 30px;
  }
`;

const typographyStyles = css`
  * {
    max-width: 100%;
  }

  > :first-child {
    margin-top: 0;
  }

  > :last-child {
    margin-bottom: 0;
  }

  p {
    margin: 1em 0;
  }

  h1 {
    margin: 1em 0;
    font-size: 2em;
    padding-bottom: 0.3em;
    border-bottom: 1px solid #dcdcdc;
  }

  h2 {
    margin: 1em 0;
    font-size: 1.5em;
    padding-bottom: 0.3em;
    border-bottom: 1px solid #dcdcdc;
  }

  h3 {
    margin: 1em 0;
    font-size: 1.333em;
  }

  h4 {
    margin: 1em 0;
    font-size: 1.15em;
  }

  h5 {
    margin: 1em 0;
    font-size: 1em;
  }

  h6 {
    margin: 1em 0;
    font-size: 1em;
    color: #bebebe;
  }

  hr {
    margin: 1.5em 0;
    height: 3px;
    background-color: #f0f0f0;
    border: none;
  }

  blockquote {
    margin: 1em 0;
    padding: 5px 10px;
    border-left: 3px solid #f0f0f0;
    > :first-child {
      margin-top: 0;
    }
    > :last-child {
      margin-bottom: 0;
    }
  }

  ul,
  ol {
    padding-left: 35px;
    p {
      margin: 0.25em 0;
    }
  }

  code {
    padding: 0.1em 0.2em;
    background-color: #f0f0f0;
  }

  pre code {
    padding: 0.8em;
    background-color: #f0f0f0;
  }

  table {
    border-collapse: collapse;

    td,
    th {
      border: 1px solid #dcdcdc;
      padding: 0.5em;
    }

    th {
      background-color: #f0f0f0;
    }

    tr {
      td:first-of-type,
      th:first-of-type {
        border-left: none;
      }

      td:last-of-type,
      th:last-of-type {
        border-right: none;
      }
    }

    tr:first-of-type {
      td,
      th {
        border-top: none;
      }
    }

    tr:last-of-type {
      td,
      th {
        border-bottom: none;
      }
    }
  }
`;

class Preview extends React.PureComponent {
  render() {
    return (
      <div
        className={`${previewStyles} ${typographyStyles}`}
        ref={(el) => (this.el = el)}
      >
        {this.props.data.react}
      </div>
    );
  }
}

const mainStyles = css`
  display: flex;
  flex-direction: column;
  font-family: "Lato", sans-serif;
  height: 100vh;
`;

const headerStyles = css`
  flex: 0 1 auto;
  margin: 0 15px;
  @media (min-width: 800px) {
    margin: 0 30px;
  }
  button {
    font-size: 12px;
    vertical-align: middle;
  }
  h1 {
    display: inline-block;
  }
`;

const paneStyles = css`
  height: 100%;
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  flex-wrap: nowrap;
  border-top: 1px solid black;
  @media (min-width: 800px) {
    flex-direction: row;
  }
`;

import example from "raw-loader!./example.sup";

export default class Main extends React.PureComponent {
  state = { value: "", data: {} };

  onChange = (ev) => {
    this.setState({ value: ev.value });
  };

  reset = () => {
    this.setState({ value: example.trim() });
  };

  save = _.debounce(() => {
    window.localStorage.setItem("sup", this.state.value);
  }, 500);

  parse = _.debounce(() => {
    // TODO: put this in a webworker
    const data = interpreter.parse(this.state.value);
    console.log(data);
    this.setState({ data });
  }, 50);

  componentDidMount() {
    const value = window.localStorage.getItem("sup");
    this.setState({ value: value || example.trim() });
    this.parse();
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevState.value !== this.state.value) {
      this.parse();
      this.save();
    }
  }

  render() {
    return (
      <div className={mainStyles}>
        <div className={headerStyles}>
          <h1>SUP</h1> (Simple markUP){" "}
          <button onClick={this.reset}>Reset</button>
        </div>
        <div className={paneStyles}>
          <Editor
            value={this.state.value}
            onChange={this.onChange}
            errors={this.state.data.errors}
          />
          <Preview data={this.state.data} />
        </div>
      </div>
    );
  }
}
