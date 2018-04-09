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

    this.cm.setSize(null, "100vh");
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
            padding: 10px;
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
        <div dangerouslySetInnerHTML={{ __html: this.state.html }} />
        <style jsx>{`
          div :global(p) {
            margin-top: 0.25em;
            margin-bottom: 0.5em;
            background-color: ;
          }
          div :global(p:last-child) {
            margin-bottom: 0;
          }
          div :global(li p:last-child) {
            margin-bottom: 0.5em;
          }
          .root {
            flex: 1 1 auto;
            width: 50%;
            padding: 10px;
            overflow: auto;
            font-family: sans-serif;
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
      <div>
        <CodeMirror initialValue={this.state.value} onChange={this.onChange} />
        <Preview text={this.state.value} />
        <style jsx>{`
          div {
            display: flex;
            flex-direction: row;
            flex-wrap: nowrap;
            justify-content: space-around;
          }
        `}</style>
        <style jsx global>{`
          body,
          html {
            overflow: hidden;
          }
        `}</style>
      </div>
    );
  }
}
