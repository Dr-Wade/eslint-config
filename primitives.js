import vueslint from "eslint-plugin-vue";
import tseslint from "typescript-eslint";
import vueEslintParser from "vue-eslint-parser";

// The primitives guard: a component library's parts are imported only from an agreed list.
//
// A design system that builds on a library (OpenVue, PrimeVue) lets apps import the library's
// own components and gives them its look through a preset; it does not wrap them all. The
// design system keeps the list of parts apps may import, and of the parts it replaces with its
// own. This block turns that list into lint errors:
// - an import of a replaced part fails with what to use instead;
// - an import of a part on neither list fails with `help` (usually: "ask the design system");
// - a replaced part drawn in a template without an import (registered globally or auto-imported)
//   fails too, by its tag, when `components` names it.
//
// It sets `no-restricted-imports` and `vue/no-restricted-html-elements`. A later config that sets
// either rule replaces these options instead of adding to them, so a project that restricts other
// imports passes its own entries in `extraPaths` / `extraPatterns`.

const escape = text => text.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

/** "ConfirmDialog" → "confirm-dialog", for the kebab-case spelling of a tag. */
const kebab = name => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/**
 * @param {object} options
 * @param {string} options.from The library: "openvue". Its parts are `<from>/<part>`.
 * @param {readonly string[]} options.allowed The parts an app may import.
 * @param {Readonly<Record<string, string>>} [options.replaced] Part → what to use instead.
 * @param {Readonly<Record<string, string>>} [options.components] Template tag → what to use instead.
 * @param {string} [options.help] Said after the message for a part on neither list.
 * @param {"error" | "warn"} [options.level] "warn" while an app moves off the replaced parts.
 * @param {string[]} [options.files] The files to check; every script and Vue file by default.
 * @param {object[]} [options.extraPaths] The project's own `no-restricted-imports` paths.
 * @param {object[]} [options.extraPatterns] The project's own `no-restricted-imports` patterns.
 */
export default function primitives ({
    from,
    allowed,
    replaced = {},
    components = {},
    help = "Ask the design system first.",
    level = "error",
    files = ["**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx,vue}"],
    extraPaths = [],
    extraPatterns = []
}) {
    if (!from || !Array.isArray(allowed)) throw new TypeError("primitives(): `from` and `allowed` are required");

    const known = [...allowed, ...Object.keys(replaced)].map(escape).join("|");
    const paths = Object.entries(replaced).map(([part, use]) => ({
        name: `${from}/${part}`,
        message: `${from}/${part} is replaced by the design system. ${use}`
    }));
    const patterns = [{
        // Every part under the library except the allowed ones and the replaced ones (reported above).
        regex: known ? `^${escape(from)}/(?!(?:${known})$)` : `^${escape(from)}/`,
        message: `This ${from} part is not on the design system's list. ${help}`
    }];
    const elements = Object.entries(components).map(([tag, use]) => ({
        element: [tag, kebab(tag)],
        message: `<${tag}> is replaced by the design system. ${use}`
    }));

    // As the main config, on every entry: generated code is not ours, and its disable comments
    // name rules this block does not load. An entry without them would make ESLint lint a
    // file the main config skips.
    const ignores = ["components.d.ts", "**/dist/**", "**/src/api/**"];

    return [
        // The parsers are set so the block also works on its own, without this package's main config.
        {
            files: ["**/*.vue"],
            ignores,
            languageOptions: { parser: vueEslintParser, parserOptions: { parser: tseslint.parser, sourceType: "module" } }
        },
        {
            files: ["**/*.{ts,mts,cts,tsx}"],
            ignores,
            languageOptions: { parser: tseslint.parser }
        },
        {
            files,
            ignores,
            plugins: { vue: vueslint },
            rules: {
                "no-restricted-imports": [level, { paths: [...paths, ...extraPaths], patterns: [...patterns, ...extraPatterns] }],
                ...(elements.length ? { "vue/no-restricted-html-elements": [level, ...elements] } : {})
            }
        }
    ];
}
