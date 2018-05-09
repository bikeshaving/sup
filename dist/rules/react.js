(function webpackUniversalModuleDefinition(root, factory) {
	if(typeof exports === 'object' && typeof module === 'object')
		module.exports = factory(require("react"));
	else if(typeof define === 'function' && define.amd)
		define(["react"], factory);
	else {
		var a = typeof exports === 'object' ? factory(require("react")) : factory(root["React"]);
		for(var i in a) (typeof exports === 'object' ? exports : root)[i] = a[i];
	}
})(typeof self !== 'undefined' ? self : this, function(__WEBPACK_EXTERNAL_MODULE_41__) {
return /******/ (function(modules) { // webpackBootstrap
/******/ 	// The module cache
/******/ 	var installedModules = {};
/******/
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/
/******/ 		// Check if module is in cache
/******/ 		if(installedModules[moduleId]) {
/******/ 			return installedModules[moduleId].exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = installedModules[moduleId] = {
/******/ 			i: moduleId,
/******/ 			l: false,
/******/ 			exports: {}
/******/ 		};
/******/
/******/ 		// Execute the module function
/******/ 		modules[moduleId].call(module.exports, module, module.exports, __webpack_require__);
/******/
/******/ 		// Flag the module as loaded
/******/ 		module.l = true;
/******/
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/
/******/
/******/ 	// expose the modules object (__webpack_modules__)
/******/ 	__webpack_require__.m = modules;
/******/
/******/ 	// expose the module cache
/******/ 	__webpack_require__.c = installedModules;
/******/
/******/ 	// define getter function for harmony exports
/******/ 	__webpack_require__.d = function(exports, name, getter) {
/******/ 		if(!__webpack_require__.o(exports, name)) {
/******/ 			Object.defineProperty(exports, name, {
/******/ 				configurable: false,
/******/ 				enumerable: true,
/******/ 				get: getter
/******/ 			});
/******/ 		}
/******/ 	};
/******/
/******/ 	// getDefaultExport function for compatibility with non-harmony modules
/******/ 	__webpack_require__.n = function(module) {
/******/ 		var getter = module && module.__esModule ?
/******/ 			function getDefault() { return module['default']; } :
/******/ 			function getModuleExports() { return module; };
/******/ 		__webpack_require__.d(getter, 'a', getter);
/******/ 		return getter;
/******/ 	};
/******/
/******/ 	// Object.prototype.hasOwnProperty.call
/******/ 	__webpack_require__.o = function(object, property) { return Object.prototype.hasOwnProperty.call(object, property); };
/******/
/******/ 	// __webpack_public_path__
/******/ 	__webpack_require__.p = "";
/******/
/******/ 	// Load entry module and return exports
/******/ 	return __webpack_require__(__webpack_require__.s = 40);
/******/ })
/************************************************************************/
/******/ ({

/***/ 40:
/***/ (function(module, exports, __webpack_require__) {

"use strict";


Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.defaultRule = exports.rules = exports.escapeRules = undefined;

var _extends = Object.assign || function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; };

exports.trim = trim;

var _react = __webpack_require__(41);

var _react2 = _interopRequireDefault(_react);

function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }

function _toConsumableArray(arr) { if (Array.isArray(arr)) { for (var i = 0, arr2 = Array(arr.length); i < arr.length; i++) { arr2[i] = arr[i]; } return arr2; } else { return Array.from(arr); } }

function trim(arr) {
  if (typeof arr === "string") {
    return arr.trim();
  } else if (arr == null || arr.length === 0 || _react2.default.isValidElement(arr)) {
    return arr;
  }
  if (arr.length === 1) {
    var elem = arr[0];
    if (typeof elem === "string") {
      arr = [elem.trim()];
    }
  } else {
    var first = arr[0];
    if (typeof first === "string") {
      first = first.trimLeft();
    }
    var last = arr[arr.length - 1];
    if (typeof last === "string") {
      last = last.trimRight();
    }
    arr = [first].concat(_toConsumableArray(arr.slice(1, -1)), [last]);
  }
  return arr.filter(function (el) {
    return el;
  });
}

var beginRule = {
  react: {
    tag: function tag(token) {
      var groups = token.groups;
      if (groups.length <= 1) {
        return null;
      }
      return trim(groups[groups.length - 1].data.react);
    }
  }
};

var endRule = {
  react: {
    tag: function tag() {
      return null;
    }
  }
};

var h1Rule = {
  react: {
    line: function line(_line, i) {
      if (!_line.wrap) {
        return _react2.default.createElement(
          _react2.default.Fragment,
          { key: "l" + i },
          _line.data.react
        );
      }
      return _react2.default.createElement(
        "h1",
        { key: "l" + i },
        trim(_line.data.react)
      );
    }
  }
};

var h2Rule = {
  react: {
    line: function line(_line2, i) {
      if (!_line2.wrap) {
        return _react2.default.createElement(
          _react2.default.Fragment,
          { key: "l" + i },
          _line2.data.react
        );
      }
      return _react2.default.createElement(
        "h2",
        { key: "l" + i },
        trim(_line2.data.react)
      );
    }
  }
};

var h3Rule = {
  react: {
    line: function line(_line3, i) {
      if (!_line3.wrap) {
        return _react2.default.createElement(
          _react2.default.Fragment,
          { key: "l" + i },
          _line3.data.react
        );
      }
      return _react2.default.createElement(
        "h3",
        { key: "l" + i },
        trim(_line3.data.react)
      );
    }
  }
};

var h4Rule = {
  react: {
    line: function line(_line4, i) {
      if (!_line4.wrap) {
        return _react2.default.createElement(
          _react2.default.Fragment,
          { key: "l" + i },
          _line4.data.react
        );
      }
      return _react2.default.createElement(
        "h4",
        { key: "l" + i },
        trim(_line4.data.react)
      );
    }
  }
};

var h5Rule = {
  react: {
    line: function line(_line5, i) {
      if (!_line5.wrap) {
        return _react2.default.createElement(
          _react2.default.Fragment,
          { key: "l" + i },
          _line5.data.react
        );
      }
      return _react2.default.createElement(
        "h5",
        { key: "l" + i },
        trim(_line5.data.react)
      );
    }
  }
};

var h6Rule = {
  react: {
    line: function line(_line6, i) {
      if (!_line6.wrap) {
        return _react2.default.createElement(
          _react2.default.Fragment,
          { key: "l" + i },
          _line6.data.react
        );
      }
      return _react2.default.createElement(
        "h6",
        { key: "l" + i },
        trim(_line6.data.react)
      );
    }
  }
};

var hrRule = {
  react: {
    tag: function tag(token) {
      return _react2.default.createElement("hr", { key: token.position.start.offset });
    }
  }
};

var strongRule = {
  react: {
    tag: function tag(token) {
      var groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      var children = trim(groups[groups.length - 1].data.react);
      return _react2.default.createElement(
        "strong",
        { key: token.position.start.offset },
        children
      );
    }
  }
};

var emphasisRule = {
  react: {
    tag: function tag(token) {
      var groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      var children = trim(groups[groups.length - 1].data.react);
      return _react2.default.createElement(
        "em",
        { key: token.position.start.offset },
        children
      );
    }
  }
};

var strikeRule = {
  react: {
    tag: function tag(token) {
      var groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      var children = trim(groups[groups.length - 1].data.react);
      return _react2.default.createElement(
        "strike",
        { key: token.position.start.offset },
        children
      );
    }
  }
};

var linkRule = {
  react: {
    tag: function tag(token) {
      var groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      var href = groups[0].data.text.trim();
      var children = trim(groups[groups.length - 1].data.react);
      return _react2.default.createElement(
        "a",
        { href: href, key: token.position.start.offset },
        children
      );
    }
  }
};

var imageRule = {
  react: {
    tag: function tag(token) {
      var groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      var src = groups[0].data.text.trim();
      var alt = groups[1] ? groups[1].data.text.trim() || " " : " ";
      return _react2.default.createElement("img", { src: src, alt: alt, key: token.position.start.offset });
    }
  }
};

var itemRule = {
  react: {
    tag: function tag(token) {
      var groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      var children = trim(groups[groups.length - 1].data.react);
      return _react2.default.createElement(
        "li",
        { key: token.position.start.offset },
        children
      );
    }
  }
};

var stepsRule = {
  react: {
    tag: function tag(token) {
      var groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      var children = trim(groups[groups.length - 1].data.react);
      return _react2.default.createElement(
        "ol",
        { key: token.position.start.offset },
        children
      );
    }
  },
  childRules: {
    "-": itemRule
  }
};

var pointsRule = {
  react: {
    tag: function tag(token) {
      var groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      var children = trim(groups[groups.length - 1].data.react);
      return _react2.default.createElement(
        "ul",
        { key: token.position.start.offset },
        children
      );
    }
  },
  childRules: {
    "-": itemRule
  }
};

var blockquoteRule = {
  react: {
    tag: function tag(token) {
      var groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      var children = trim(groups[groups.length - 1].data.react);
      return _react2.default.createElement(
        "blockquote",
        { key: token.position.start.offset },
        children
      );
    }
  }
};

var codeRule = {
  react: {
    tag: function tag(token) {
      var groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      var children = trim(groups[groups.length - 1].data.react);
      return _react2.default.createElement(
        "code",
        { key: token.position.start.offset },
        children
      );
    }
  }
};

var codeblockRule = {
  react: {
    tag: function tag(token) {
      var groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      var language = void 0;
      if (groups.length > 1) {
        language = groups[0].data.text.trim();
      }
      var children = groups[groups.length - 1].data.react;
      return _react2.default.createElement(
        "pre",
        { key: token.position.start.offset },
        _react2.default.createElement(
          "code",
          { className: "hljs" + (language ? " language-" + language : "") },
          children
        )
      );
    },
    line: function line(_line7, i) {
      var children = _line7.data.react;
      if (children[0] && typeof children[0] === "string") {
        children = [children[0].replace(/^\n/, "")].concat(_toConsumableArray(children.slice(1)));
      }
      return _react2.default.createElement(
        _react2.default.Fragment,
        { key: "l" + i },
        children
      );
    }
  }
};

var tableCellRule = {
  react: {
    tag: function tag(token) {
      var groups = token.groups;
      if (groups.length === 0) {
        return _react2.default.createElement("td", { key: token.position.start.offset });
      }
      var children = trim(groups[groups.length - 1].data.react);
      return _react2.default.createElement(
        "td",
        { key: token.position.start.offset },
        children
      );
    }
  }
};

var tableHeaderCellRule = {
  react: {
    tag: function tag(token) {
      var groups = token.groups;
      if (groups.length === 0) {
        return _react2.default.createElement("th", { key: token.position.start.offset });
      }
      var children = trim(groups[groups.length - 1].data.react);
      return _react2.default.createElement(
        "th",
        { key: token.position.start.offset },
        children
      );
    }
  }
};

var tableHeaderRule = {
  react: {
    line: function line(_line8, i) {
      if (trim(_line8.data.react).length) {
        return _react2.default.createElement(
          "tr",
          { key: "l" + i },
          trim(_line8.data.react)
        );
      }
      return null;
    }
  },
  childRules: {
    "|": tableHeaderCellRule
  }
};

// TODO: fix table warnings Y THO
var tableRule = {
  react: {
    tag: function tag(token) {
      var groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      var children = trim(groups[groups.length - 1].data.react);
      return _react2.default.createElement(
        "table",
        { key: token.position.start.offset },
        children
      );
    },
    line: function line(_line9, i) {
      if (!_line9.wrap) {
        return _react2.default.createElement(
          _react2.default.Fragment,
          { key: "l" + i },
          _line9.data.react
        );
      } else if (trim(_line9.data.react).length) {
        return _react2.default.createElement(
          "tr",
          { key: "l" + i },
          trim(_line9.data.react)
        );
      }
      return null;
    }
  },
  childRules: {
    "|": tableCellRule,
    __header: tableHeaderRule
  }
};

var escapeRule = {
  react: {
    tag: function tag(token) {
      return token.name;
    }
  }
};

var nonBreakingSpaceRule = {
  react: {
    tag: function tag() {
      return "\xA0";
    }
  }
};

var lineBreakRule = {
  react: {
    tag: function tag(token) {
      return _react2.default.createElement("br", { key: token.position.start.offset });
    }
  }
};

var escapeRules = exports.escapeRules = {
  "\\": escapeRule,
  "{": escapeRule,
  "}": escapeRule,
  "`": escapeRule,
  " ": nonBreakingSpaceRule,
  "\n": lineBreakRule
};

var rules = exports.rules = _extends({
  begin: beginRule,
  end: endRule,
  h1: h1Rule,
  h2: h2Rule,
  h3: h3Rule,
  h4: h4Rule,
  h5: h5Rule,
  h6: h6Rule,
  hr: hrRule,
  b: strongRule,
  i: emphasisRule,
  strike: strikeRule,
  link: linkRule,
  image: imageRule,
  steps: stepsRule,
  points: pointsRule,
  blockquote: blockquoteRule,
  code: codeRule,
  codeblock: codeblockRule,
  table: tableRule
}, escapeRules);

var defaultRule = exports.defaultRule = {
  react: {
    tag: function tag(token) {
      var groups = token.groups;
      if (groups.length === 0) {
        return null;
      }
      return trim(groups[groups.length - 1].data.react);
    },
    text: function text(token) {
      return token.text;
    },
    line: function line(_line10, i) {
      if (!_line10.wrap) {
        return _react2.default.createElement(
          _react2.default.Fragment,
          { key: "l" + i },
          _line10.data.react
        );
      } else if (trim(_line10.data.react).length) {
        return _react2.default.createElement(
          "p",
          { key: "l" + i },
          trim(_line10.data.react)
        );
      }
      return null;
    },
    join: function join(a, b) {
      a = a == null ? [] : a;
      a = _react2.default.isValidElement(a) ? [a] : a;
      return b != null ? a.concat(b) : a;
    }
  }
};

/***/ }),

/***/ 41:
/***/ (function(module, exports) {

module.exports = __WEBPACK_EXTERNAL_MODULE_41__;

/***/ })

/******/ });
});