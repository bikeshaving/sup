const path = require("path");
const webpack = require("webpack");
const UglifiyJSPlugin = require("uglifyjs-webpack-plugin");

const isProduction = process.env.NODE_ENV === "production";
module.exports = {
  entry: {
    index: "./src/index.js",
    "rules/react": "./src/rules/react.js",
  },
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: isProduction ? "[name].min.js" : "[name].js",
    libraryTarget: "umd",
  },
  externals: {
    react: {
      root: "React",
      commonjs2: "react",
      commonjs: "react",
      amd: "react",
      umd: "react",
    },
  },
  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: {
          loader: "babel-loader",
        },
      },
    ],
  },
  plugins: isProduction
    ? [
        new webpack.DefinePlugin({
          "process.env.NODE_ENV": JSON.stringify("production"),
        }),
        new UglifiyJSPlugin({
          sourceMap: true,
          // http://sap.github.io/chevrotain/docs/FAQ.html#MINIFIED
          mangle: false,
        }),
      ]
    : [],
};
