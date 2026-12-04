import vueslint from "eslint-plugin-vue";
import tseslint from "typescript-eslint";
import vueEslintParser from "vue-eslint-parser";

// The design-system guard: colours come from the project's tokens, never typed in place.
// It flags a Tailwind palette class (`text-neutral-950`, `dark:bg-blue-600`, `bg-black/60`),
// an arbitrary colour (`bg-[#1f2937]`) and a colour literal in code (`"#fff"`, `"rgb(0 0 0)"`).
//
// Two kinds of file are allowed colours, and a project names them in its own config:
// the file that defines the tokens (a PrimeVue preset, a theme.ts) and anything that must
// keep a fixed colour whatever the theme (a QR code is black on white), with a comment
// saying why. Primitives under `components/ui/` are skipped: they are where tokens are
// applied. Plain `.css` files are not linted by ESLint; with Tailwind, colours rarely go there.
//
// Raw `<button>`/`<input>` are not flagged: a bare button (a menu item, a row that expands)
// is legitimate, and a rule cannot tell it from a hand-made one.

const PALETTE = "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white";
const UTILITY = "bg|text|border|border-[trblxy]|ring|ring-offset|outline|fill|stroke|divide|from|via|to|decoration|shadow|accent|caret|placeholder";
const VARIANTS = "([^\\s:'\"]+:)*";

/** One class: `md:hover:text-blue-600/80`. */
const PALETTE_CLASS = `/^${VARIANTS}(${UTILITY})-(${PALETTE})(-\\d+)?(\\x2F\\d+)?$/`;
const ARBITRARY_CLASS = `/^${VARIANTS}(${UTILITY})-\\[(#|rgb|hsl|oklch|oklab)/`;

const message = "Use a colour token from the design system, not a raw colour.";
/** The same, inside any string: `:class="ok ? 'bg-blue-600' : ''"`, a cva variant in a .ts file. */
const LITERALS = [
    { selector: `Literal[value=/(^|\\s)${VARIANTS}(${UTILITY})-(${PALETTE})(-\\d+)?(\\x2F\\d+)?($|\\s)/]`, message },
    { selector: `Literal[value=/(^|\\s)${VARIANTS}(${UTILITY})-\\[(#|rgb|hsl|oklch|oklab)/]`, message },
    { selector: "Literal[value=/^#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$|\\b(rgba?|hsla?|oklch|oklab)\\(/]", message }
];

// Primitives apply the tokens; generated code is skipped, as in the main config. Every `.vue`
// file is parsed (the base config above lints them all); a `.ts` file only when it is ours.
const ignores = ["**/components/ui/**", "**/src/api/**", "components.d.ts"];

// The parsers are set so the block also works on its own, without this package's main config.
export default [
    // The Vue processor and `vue/comment-directive`, so `<!-- eslint-disable-next-line -->` works
    // in a template.
    ...vueslint.configs["flat/base"],
    {
        files: ["**/*.vue"],
        languageOptions: { parser: vueEslintParser, parserOptions: { parser: tseslint.parser, sourceType: "module" } }
    },
    {
        files: ["**/*.ts"],
        ignores,
        languageOptions: { parser: tseslint.parser }
    },
    {
        files: ["**/*.vue", "**/*.ts", "**/*.js"],
        ignores,
        plugins: { vue: vueslint },
        rules: {
            "vue/no-restricted-class": ["error", PALETTE_CLASS, ARBITRARY_CLASS],
            "vue/no-restricted-syntax": ["error", ...LITERALS],
            "no-restricted-syntax": ["error", ...LITERALS]
        }
    }
];
