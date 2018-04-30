import React from "react";
import _ from "lodash";
import "normalize.css";
let CodeMirror = null;
if (typeof window !== "undefined" && typeof window.navigator !== "undefined") {
  CodeMirror = require("codemirror");
  // TODO: create a better closebracket plugin for sup
  require("codemirror/addon/edit/closebrackets");
  require("codemirror/addon/lint/lint");
  require("./codemirror-sup");
  require("codemirror/lib/codemirror.css");
  require("codemirror/addon/lint/lint.css");
}

import hljs from "highlight.js";
hljs.configure({
  tabReplace: "  ",
});
import hljsSup from "./highlight.js-sup";
hljs.registerLanguage("sup", hljsSup);

// https://github.com/zeit/next-plugins/issues/70
import "../node_modules/highlight.js/styles/ascetic.css";

import { Interpreter } from "../src/index";
import "./main.css";

class Editor extends React.Component {
  static defaultProps = {
    onChange() {},
    errors: [],
  };

  lint = () => {
    return this.props.errors.map(error => ({
      message: error.message,
      from: CodeMirror.Pos(error.position.start.line, error.position.start.col),
      to: CodeMirror.Pos(error.position.end.line, error.position.end.col + 1),
    }));
  };

  componentDidMount() {
    this.cm = CodeMirror(this.el, {
      value: this.props.initialValue,

      lineNumbers: false,
      lineWrapping: true,
      tabSize: 2,

      mode: "sup",
      autoCloseBrackets: true,
      lint: this.lint,
    });

    this.cm.setSize("100%", "100%");
    this.cm.on("change", cm => {
      this.props.onChange({ value: cm.getValue() });
    });
  }

  render() {
    return (
      <div className="root">
        <div className="cm" ref={el => (this.el = el)} />
        <style jsx>{`
          .root {
            width: 100%;
            height: 50%;
            border-bottom: 1px solid black;
            @media (min-width: 800px) {
              width: 50%;
              height: 100%;
              border-right: 1px solid black;
              border-bottom: none;
            }
          }
          .cm {
            width: 100%;
            height: 100%;
            :global(.CodeMirror) {
              font-family: "Inconsolata", monospace;
            }
            :global(.CodeMirror-lines) {
              margin: 15px;
              @media (min-width: 800px) {
                margin: 30px;
              }
              overflow: hidden;
            }
          }
        `}</style>
      </div>
    );
  }
}

const interpreter = new Interpreter();
import { rules, defaultRule } from "../src/rules/react";
interpreter.mergeRules(rules, defaultRule, { react: [] });
class Preview extends React.Component {
  componentDidUpdate(prevProps) {
    if (prevProps.data.html !== this.props.data.html) {
      this.previewEl
        .querySelectorAll("pre > code")
        .forEach(hljs.highlightBlock);
    }
  }

  render() {
    return (
      <div className="root">
        <div ref={el => (this.previewEl = el)} className="preview-html">
          {this.props.data.react}
        </div>
        <style jsx>{`
          .root {
            width: 100%;
            height: 50%;
            display: flex;
            flex-direction: column;
            flex: 1 1 auto;
            @media (min-width: 800px) {
              width: 50%;
              height: 100%;
            }
          }
          .preview-html {
            flex: 1 1 auto;
            padding: 15px;
            overflow: auto;
            @media (min-width: 800px) {
              padding: 30px;
            }
          }
        `}</style>
      </div>
    );
  }
}

import example from "./example.sup";
export default class Main extends React.Component {
  state = { value: example.trim(), data: {} };

  onChange = ev => {
    this.setState({ value: ev.value });
    this.parse();
  };

  parse = _.debounce(() => {
    // TODO: put this in a webworker
    const data = interpreter.parse(this.state.value);
    console.log(data);
    this.setState({ data });
  }, 50);

  componentDidMount() {
    this.parse();
  }

  render() {
    return (
      <div className="root">
        <div className="header">
          <h1>Sup</h1>
        </div>
        <div className="pane">
          <Editor
            initialValue={this.state.value}
            onChange={this.onChange}
            errors={this.state.data.errors}
          />
          <Preview data={this.state.data} />
        </div>
        <style jsx>{`
          .root {
            display: flex;
            flex-direction: column;
            font-family: "Lato", sans-serif;
            height: 100vh;
          }
          .header {
            flex: 0 1 auto;
            margin: 0 15px;
            @media (min-width: 800px) {
              margin: 0 30px;
            }
          }
          .pane {
            height: 100%;
            display: flex;
            flex: 1 1 auto;
            flex-direction: column;
            flex-wrap: nowrap;
            border-top: 1px solid black;
            @media (min-width: 800px) {
              flex-direction: row;
            }
          }
        `}</style>
      </div>
    );
  }
}
