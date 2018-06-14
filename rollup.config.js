import babel from "rollup-plugin-babel";
import resolve from "rollup-plugin-node-resolve";
import commonjs from "rollup-plugin-commonjs";

export default {
  experimentalCodeSplitting: true,
  input: ["src/index.ts", "src/interpreter.ts", "src/parser.ts", "src/rules/react.tsx"],

  external: ["react"],
  output: {
    dir: "lib",
    format: "cjs",
  },
  plugins: [
    babel({ exclude: "node_modules/**" }),
    resolve({
      extensions: [".mjs", ".js", ".jsx", ".json", ".node", ".ts", ".tsx"],
    }),
    commonjs({
      include: "node_modules/**",
      ignoreGlobal: false,
      namedExports: {
        "node_modules/chevrotain/lib/src/api.js": ["createToken", "Lexer", "Parser"],
      },
    }),
  ],
}
