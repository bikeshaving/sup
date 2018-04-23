import React from "react";
import _ from "lodash";
import "normalize.css";
let CM = null;
if (typeof window !== "undefined" && typeof window.navigator !== "undefined") {
  CM = require("codemirror");
}
import "codemirror/lib/codemirror.css";
import hljs from "highlight.js";
// https://github.com/zeit/next-plugins/issues/70
import "../node_modules/highlight.js/styles/default.css";

import { Interpreter } from "../src/index";
import "./preview.css";

class CodeMirror extends React.Component {
  static defaultProps = {
    onChange() {},
  };

  componentDidMount() {
    this.cm = CM(this.el, {
      value: this.props.initialValue,
      lineNumbers: true,
      lineWrapping: true,
      tabSize: 2,
    });

    this.cm.setSize(null, "100%");
    this.cm.on("change", cm => {
      this.props.onChange({ value: cm.getValue() });
    });
  }

  render() {
    return (
      <div ref={el => (this.el = el)}>
        <style jsx>{`
          div {
            width: 50%;
            border-right: 1px solid black;
            @media (max-width: 800px) {
              width: 100%;
              height: 50%;
              border-right: none;
              border-bottom: 1px solid black;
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
            display: flex;
            flex-direction: column;
            width: 50%;
            height: 100%;
            flex: 1 1 auto;
            @media (max-width: 800px) {
              width: 100%;
              height: 50%;
            }
          }
          .preview-html {
            flex: 1 1 auto;
            padding: 50px;
            overflow: auto;
          }
        `}</style>
      </div>
    );
  }
}

import example from "./example.sup";
export default class Main extends React.Component {
  state = {
    value: example,
  };

  onChange = ev => {
    this.setState({ value: ev.value });
  };

  render() {
    return (
      <div className="root">
        <div className="header">
          <h1>Sup</h1>
        </div>
        <div className="pane">
          <CodeMirror
            initialValue={this.state.value}
            onChange={this.onChange}
          />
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
          }
          .pane {
            display: flex;
            flex: 1 1 auto;
            height: 100%;
            flex-direction: row;
            flex-wrap: nowrap;
            border-top: 1px solid black;
            @media (max-width: 800px) {
              flex-direction: column;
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
