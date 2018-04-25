import React from "react";
import _ from "lodash";
import "normalize.css";
let CodeMirror = null;
if (typeof window !== "undefined" && typeof window.navigator !== "undefined") {
  CodeMirror = require("codemirror");
  require("codemirror/addon/edit/closebrackets");
  require("./codemirror-sup");
}
import "codemirror/lib/codemirror.css";

import hljs from "highlight.js";
hljs.configure({
  tabReplace: "  ",
});
import hljsSup from "./highlight.js-sup";
hljs.registerLanguage("sup", hljsSup);

// https://github.com/zeit/next-plugins/issues/70
// import "../node_modules/highlight.js/styles/ascetic.css";
import "../node_modules/highlight.js/styles/default.css";

import { Interpreter } from "../src/index";
import "./preview.css";

class Editor extends React.Component {
  static defaultProps = {
    onChange() {},
  };

  componentDidMount() {
    this.cm = CodeMirror(this.el, {
      value: this.props.initialValue,

      lineNumbers: false,
      lineWrapping: true,
      tabSize: 2,
      scrollbarStyle: null,

      mode: "sup",
      autoCloseBrackets: true,
    });

    this.cm.setSize(null, "100%");
    this.cm.on("change", cm => {
      this.props.onChange({ value: cm.getValue() });
    });
  }

  render() {
    return (
      <div className="root">
        <div ref={el => (this.el = el)} />
        <style jsx>{`
          .root {
            width: 100%;
            height: 50%;
            padding: 15px;
            overflow: auto;
            border-bottom: 1px solid black;
            @media (min-width: 800px) {
              width: 50%;
              height: 100%;
              padding: 30px;
              border-right: 1px solid black;
              border-bottom: none;
            }
          }
        `}</style>
      </div>
    );
  }
}

const interpreter = new Interpreter();
class Preview extends React.Component {
  state = { data: {} };

  parse = _.debounce(() => {
    const data = interpreter.parse(this.props.text);
    if (data.html !== this.state.data.html) {
      console.log(data);
      this.setState({ data });
      this.previewEl
        .querySelectorAll("pre > code")
        .forEach(block => hljs.highlightBlock(block));
    }
  }, 50);

  componentDidMount() {
    this.parse();
  }

  componentDidUpdate() {
    this.parse();
  }

  render() {
    return (
      <div className="root">
        <div
          ref={el => (this.previewEl = el)}
          className="preview-html"
          dangerouslySetInnerHTML={{ __html: this.state.data.html }}
        />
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
            padding: 30px;
            overflow: auto;
          }
        `}</style>
      </div>
    );
  }
}

import example from "./example.sup";
export default class Main extends React.Component {
  state = { value: example };

  onChange = ev => {
    this.setState({ value: ev.value });
  };

  render() {
    return (
      <div className="root">
        <div className="header">
          <h1>Sup</h1>
          <button>Reset</button>
        </div>
        <div className="pane">
          <Editor initialValue={this.state.value} onChange={this.onChange} />
          <Preview text={this.state.value} />
        </div>
        <style jsx>{`
          .root {
            display: flex;
            flex-direction: column;
            font-family: sans-serif;
            height: 100vh;
          }
          .header {
            flex: 0 1 auto;
            margin: 0 10px;
            h1 {
              display: inline-block;
            }
            button {
              font-size: 12px;
              margin: 0 10px;
              vertical-align: 2px;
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
        <style jsx global>{`
          body,
          html {
            overflow: hidden;
          }
          * {
            box-sizing: border-box;
          }
        `}</style>
      </div>
    );
  }
}
