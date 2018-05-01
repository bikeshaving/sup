const path = require("path");
const webpack = require("webpack");
const UglifiyJSPlugin = require("uglifyjs-webpack-plugin");

module.exports = {
  entry: {
    index: "./src/index.js",
  },
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "[name].js",
    library: "Sup",
    libraryTarget: "umd",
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
  plugins: [
    new webpack.DefinePlugin({
      "process.env.NODE_ENV": "production",
    }),
    new UglifiyJSPlugin({
      sourceMap: true,
      uglifyOptions: {
        // TODO: don’t mangle token names
        mangle: {},
      },
    }),
  ],
};
