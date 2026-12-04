# ESLint Config

## Getting started

Install peer dependencies with 

```
pnpm i -D eslint \
eslint-plugin-vue \
vue-eslint-parser \
typescript-eslint \
@stylistic/eslint-plugin
```

install the package with

`pnpm i -D @drwade/eslint-config`

## Usage

Create eslint.config.js in project

```js
import eslintConfig from "@drwade/eslint-config";

export default [
    ...eslintConfig
];
```

### Design-system guard

A project with a design system (tokens and `components/ui/` primitives) adds the `ui` block.
It fails on a colour typed in place instead of a token: a Tailwind palette class
(`text-neutral-950`, `dark:bg-blue-600`, `bg-black/60`), an arbitrary colour (`bg-[#1f2937]`)
or a colour literal in code (`"#fff"`, `"rgb(0 0 0)"`). Files under `components/ui/` are skipped.

```js
import eslintConfig from "@drwade/eslint-config";
import ui from "@drwade/eslint-config/ui";

export default [
    ...eslintConfig,
    ...ui,
    // The file that defines the tokens may hold colours.
    { files: ["src/theme.ts"], rules: { "no-restricted-syntax": "off" } }
];
```

Something that must keep a fixed colour whatever the theme (a QR code is black on white) says
why on the line above: `<!-- eslint-disable-next-line vue/no-restricted-class -- a QR code is black on white -->`.

The block also works on its own, after another ESLint config.

## Recommendation

Setup .vscode folder in root directory and add the following in a settings.json file.

```json
{
    "editor.formatOnSave": false,
    "files.autoSave": "onFocusChange",
    "editor.codeActionsOnSave": {
      "source.fixAll.eslint": "always"
    },
    "eslint.validate": [
      "vue",
      "javascript",
      "typescript"
    ],
  }
```

## Patching projects
1. `ncu` - check updates.
2. `ncu -u` - update.
3. `pnpm i` - install update.
4. `pnpm eslint` - used to verify that eslint lints propperly.
