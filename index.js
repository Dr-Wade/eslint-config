import vueslint from "eslint-plugin-vue";
import tseslint from "typescript-eslint";
import vueEslintParser from "vue-eslint-parser";
import stylisticPlugin from "@stylistic/eslint-plugin";

export default [
    ...vueslint.configs["flat/recommended"],
    {
        ignores: ["components.d.ts", "**/dist/**", "**/src/api/**"],
        files: ["**/*.js", "**/*.ts", "**/*.vue"],
        languageOptions: {
            ecmaVersion: 2023,
            parser: vueEslintParser,
            parserOptions: { 
                parser: tseslint.parser
            }
        },
        plugins: {
            "@stylistic": stylisticPlugin,
            "vue": vueslint
        },
        rules: {
            "no-console":
                process.env.NODE_ENV === "production"
                    ? ["error", { allow: ["error"] }]
                    : "warn",
            "no-debugger": process.env.NODE_ENV === "production" ? "error" : "warn",
            "@stylistic/array-bracket-spacing": ["error", "never"],
            "@stylistic/arrow-parens": ["error", "as-needed"],
            "@stylistic/brace-style": ["error", "1tbs", { allowSingleLine: true }],
            "@stylistic/indent": ["error", 2, { SwitchCase: 1 }],
            "@stylistic/member-delimiter-style": [
                "error",
                {
                    multiline: {
                        delimiter: "none",
                        requireLast: false,
                    },
                    singleline: {
                        delimiter: "semi",
                        requireLast: false,
                    },
                    multilineDetection: "brackets",
                },
            ],
            "@stylistic/object-curly-spacing": ["error", "always"],
            "@stylistic/padded-blocks": ["error", "never"],
            "@stylistic/quote-props": ["error", "consistent-as-needed"],
            "@stylistic/quotes": ["error", "double", { avoidEscape: true, allowTemplateLiterals: true }],
            "@stylistic/semi": ["error", "always"],
            "@stylistic/space-before-function-paren": ["error", "always"],
            "vue/array-bracket-spacing": "error",
            "vue/arrow-spacing": "error",
            "vue/block-spacing": "error",
            "vue/brace-style": "error",
            "vue/camelcase": "error",
            "vue/component-name-in-template-casing": "error",
            "vue/eqeqeq": "error",
            "vue/key-spacing": "error",
            "vue/object-curly-spacing": ["error", "always"],
            "vue/space-infix-ops": "error",
            "vue/space-unary-ops": "error",
            "vue/no-empty-component-block": "error",
            "vue/multi-word-component-names": "off",
            "vue/attributes-order": ["error", {
                order: [
                    "DEFINITION",
                    "LIST_RENDERING",
                    "CONDITIONALS",
                    "RENDER_MODIFIERS",
                    "GLOBAL",
                    ["UNIQUE", "SLOT"],
                    "TWO_WAY_BINDING",
                    "OTHER_DIRECTIVES",
                    "OTHER_ATTR",
                    "EVENTS",
                    "CONTENT"
                ],
                alphabetical: true
            }],
            "@stylistic/jsx-sort-props": [1, { multiline: "last" }]
        },
    },
];
