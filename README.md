# tool-tip
[![tests](https://img.shields.io/github/actions/workflow/status/substrate-system/tool-tip/nodejs.yml?style=flat-square)](https://github.com/substrate-system/tool-tip/actions/workflows/nodejs.yml)
[![types](https://img.shields.io/npm/types/@substrate-system/tool-tip?style=flat-square)](README.md)
[![module](https://img.shields.io/badge/module-ESM%2FCJS-blue?style=flat-square)](README.md)
[![install size](https://flat.badgen.net/packagephobia/install/@bicycle-codes/keys?cache-control=no-cache)](https://packagephobia.com/result?p=@bicycle-codes/keys)
[![GZip size](https://img.badgesize.io/https%3A%2F%2Fesm.sh%2F%40substrate-system%2Ftool-tip%2Fes2022%2Findex.mjs?style=flat-square&compression=gzip)](https://esm.sh/@substrate-system/tool-tip/es2022/tool-tip.mjs)
[![semantic versioning](https://img.shields.io/badge/semver-2.0.0-blue?logo=semver&style=flat-square)](https://semver.org/)
[![Common Changelog](https://nichoth.github.io/badge/common-changelog.svg)](./CHANGELOG.md)
[![license](https://img.shields.io/badge/license-Big_Time-blue?style=flat-square)](LICENSE)


Webcomponent for tooltips &mdash; text when you hover.


[See a live demo](https://substrate-system.github.io/tool-tip/)

<details><summary><h2>Contents</h2></summary>

<!-- toc -->

- [Install](#install)
- [Example](#example)
- [API](#api)
  * [ESM](#esm)
  * [Common JS](#common-js)
- [Attributes](#attributes)
- [CSS](#css)
  * [Import CSS](#import-css)
- [Use](#use)
  * [JS](#js)
  * [HTML](#html)
  * [pre-built](#pre-built)

<!-- tocstop -->

</details>

## Install

```sh
npm i -S @substrate-system/tool-tip
```

## Example

```html
<tool-tip content="This is a tooltip">
    <!-- put the target as a child of tool-tip -->
    <button>Hover me</button>
</tool-tip>
```

## API

This exposes ESM and common JS via
[package.json `exports` field](https://nodejs.org/api/packages.html#exports).

### ESM
```js
import { ToolTip } from '@substrate-system/tool-tip'
```

### Common JS
```js
require('@substrate-system/tool-tip')
```

## Attributes

| Attribute | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `content` | `string` | `""` | The text content of the tooltip. |
| `placement` | `Placement` | `"top"` | Where to place the tooltip relative to the target. |
| `trigger` | `string` | `"hover focus"` | Space-separated list of triggers: `hover`, `focus`, `click`, `manual`. |
| `disabled` | `boolean` | `false` | If true, the tooltip will not be shown. |
| `distance` | `number` | `8` | Distance in pixels from the target. |
| `skidding` | `number` | `0` | Lateral offset in pixels. |
| `delay` | `number` | `0` | Delay in milliseconds before showing the tooltip on hover. |
| `hoist` | `boolean` | `false` | If true, the tooltip will be appended to `document.body`. |

### `placement`

```html
<tool-tip content="example" placement="left"></tool-tip>
```

```ts
export type Placement =
    | 'top'
    | 'top-start'
    | 'top-end'
    | 'right'
    | 'right-start'
    | 'right-end'
    | 'bottom'
    | 'bottom-start'
    | 'bottom-end'
    | 'left'
    | 'left-start'
    | 'left-end'
```

## CSS

### Import CSS

```js
import '@substrate-system/tool-tip/css'
```

Or minified:
```js
import '@substrate-system/tool-tip/min/css'
```

## Use

This calls the global function `customElements.define`. Just import, then use
the tag in your HTML.

The target, or the element with the tooltip, should be the child of a
`tool-tip` element.

### JS

```js
import '@substrate-system/tool-tip'
```

### HTML
```html
<tool-tip content="This is a tooltip">
    <!-- put the target as a child of tool-tip -->
    <button>Hover me</button>
</tool-tip>
```

### pre-built

This package exposes minified JS and CSS files too. Copy them to a location
that is accessible to your web server, then link to them in HTML.

#### copy
```sh
cp ./node_modules/@substrate-system/tool-tip/dist/index.min.js ./public/tool-tip.min.js
cp ./node_modules/@substrate-system/tool-tip/dist/style.min.css ./public/tool-tip.css
```

#### HTML
```html
<head>
    <link rel="stylesheet" href="./tool-tip.css">
</head>
<body>
    <!-- ... -->
    <script type="module" src="./tool-tip.min.js"></script>
</body>
```
