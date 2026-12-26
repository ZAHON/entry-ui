# isShadowRoot

Verifies whether a given value is a valid ShadowRoot instance, with support for cross-realm environments.

[![Source](https://img.shields.io/badge/Source-GitHub-gray?logo=github)](https://github.com/ZAHON/entry-ui/tree/main/packages/utilities/src/dom/is-shadow-root)
[![Issue](https://img.shields.io/badge/Report-Issue-red?logo=github)](https://github.com/ZAHON/entry-ui/issues/new?title=[Entry%20UI%20Utilities%20isShadowRoot]%20Issue)

## Import

```ts
import { isShadowRoot } from '@entry-ui/utilities/is-shadow-root';
```

## Usage

The `isShadowRoot` utility provides a safe, cross-realm type guard for detecting [`ShadowRoot`](https://developer.mozilla.org/en-US/docs/Web/API/ShadowRoot) nodes. Relying solely on a standard `value instanceof ShadowRoot` check can fail with false negatives when nodes originate from an `<iframe>` or separate window realm, and throws a `ReferenceError` in server-side rendering (SSR) environments where browser globals are undefined.

This utility first verifies that a browser window environment and the `ShadowRoot` constructor exist, then checks the target value against both the current global `ShadowRoot` interface and the `ShadowRoot` constructor resolved from the node's owner window context.

```ts
import { isShadowRoot } from '@entry-ui/utilities/is-shadow-root';

const host = document.querySelector('#my-component');
const root = host?.shadowRoot;

// Safely verify if a target value is a valid ShadowRoot (even across iframes).
if (isShadowRoot(root)) {
  // TypeScript narrows `root` to `ShadowRoot`.
  console.log(root.mode, root.host);
}
```

## API reference

This section provides a detailed technical overview of the `isShadowRoot` utility, its parameters, and its return values.

### Parameters

The `isShadowRoot` function accepts a single required parameter (marked with an asterisk `*`) representing the value to evaluate:

| Parameter | Type      | Default | Description                                                                                                                                              |
| :-------- | :-------- | :------ | :------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value*`  | `unknown` | `—`     | The value to inspect. Accepts any data type, object, or DOM node reference, including shadow roots originating from iframes or separate window contexts. |

### Returns

The `isShadowRoot` function returns a boolean type predicate indicating whether the provided value is a `ShadowRoot`:

| Type                  | Description                                                                                                                                       |
| :-------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| `value is ShadowRoot` | Returns `true` if the value is a valid `ShadowRoot` instance in either the current window or its owner window context; otherwise returns `false`. |
