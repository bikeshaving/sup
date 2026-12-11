import config from "@b9g/eslint-config";

export default [
	...config,
	{
		// The website is its own package with its own conventions.
		ignores: ["website/**"],
	},
	{
		// The benchmark and the sup command print as their job.
		files: ["bench/**", "bin/**"],
		rules: {"no-console": "off"},
	},
];
