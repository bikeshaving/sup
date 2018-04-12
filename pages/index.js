import "normalize.css";
let CM = null;
if (typeof window !== "undefined" && typeof window.navigator !== "undefined") {
  CM = require("codemirror");
}
require("codemirror/lib/codemirror.css");

import React from "react";
import _ from "lodash";
import { parseHtml } from "../src/index";

class CodeMirror extends React.Component {
  static defaultProps = {
    onChange() {}
  };

  componentDidMount() {
    this.cm = CM(this.el, {
      value: this.props.initialValue,
      lineNumbers: true,
      lineWrapping: true,
      tabSize: 2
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
          }
        `}</style>
      </div>
    );
  }
}

class Preview extends React.Component {
  state = { html: "" };

  parse = _.debounce(() => {
    const html = parseHtml(this.props.text);
    if (html !== this.state.html) {
      console.log(html);
      this.setState({ html });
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
          className="preview"
          dangerouslySetInnerHTML={{ __html: this.state.html }}
        />
        <style jsx>{`
          .root {
            flex: 1 1 auto;
            width: 50%;
            height: 100%;
            padding: 10px;
            overflow: auto;
          }
          .preview :global(p) {
            margin-top: 0.25em;
            margin-bottom: 0.5em;
          }
          .preview :global(p:last-child) {
            margin-bottom: 0.25em;
          }
        `}</style>
      </div>
    );
  }
}

export default class Main extends React.Component {
  state = {
    value: ""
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
