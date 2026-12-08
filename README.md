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

### Primitives guard

A design system that builds on a component library (OpenVue, PrimeVue) and lets apps import the
library's own parts keeps a list: the parts apps may import, and the parts it replaces with its
own. The `primitives` block turns that list into lint errors. An import of a replaced part fails
with what to use instead; an import of a part on neither list fails with `help`; a replaced part
drawn in a template without an import (registered globally or auto-imported) fails by its tag.

```js
import eslintConfig from "@drwade/eslint-config";
import primitives from "@drwade/eslint-config/primitives";

export default [
    ...eslintConfig,
    ...primitives({
        from: "openvue",
        allowed: ["button", "inputtext", "select", "config"],
        replaced: { usetoast: "Use notify() from the design system." },
        components: { Toast: "Mount the design system's NotificationsHost." },
        help: "Ask the design system first."
    })
];
```

A design system can export these options ready-made: Ådalen's kit has
`import { OPENVUE_IMPORT_RULE } from "@aadalen/ui/primitives"`, so an app writes
`...primitives(OPENVUE_IMPORT_RULE)`.

- `level: "warn"` while an app moves off the replaced parts.
- The block sets `no-restricted-imports` and `vue/no-restricted-html-elements`. A later config
  that sets either rule replaces these options, so a project that restricts other imports passes
  its own as `extraPaths` and `extraPatterns` (objects, as in the rule's own options).
- A part an app auto-imports and that is on neither list has no import to check. Only the
  replaced parts named in `components` are caught in templates.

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
