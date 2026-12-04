// Text files are bundled as strings: esbuild inlines any .txt file. That is how
// Sup documents and source shown on the page get into the bundle.
declare module "*.txt" {
  const source: string;
  export default source;
}
