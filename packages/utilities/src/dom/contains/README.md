# contains

Determines whether a parent element contains a target child element, including across Shadow DOM boundaries.

[![Source](https://img.shields.io/badge/Source-GitHub-gray?logo=github)](https://github.com/ZAHON/entry-ui/tree/main/packages/utilities/src/dom/contains)
[![Issue](https://img.shields.io/badge/Report-Issue-red?logo=github)](https://github.com/ZAHON/entry-ui/issues/new?title=[Entry%20UI%20Utilities%20contains]%20Issue)

## Import

```ts
import { contains } from '@entry-ui/utilities/contains';
```

## Usage

The `contains` utility solves a common limitation of the native [`Node.prototype.contains()`](https://developer.mozilla.org/en-US/docs/Web/API/Node/contains) API when working with Web Components and encapsulated DOM trees. While the standard browser method checks descendants within the same document tree, it returns `false` if the target node is nested inside a [`ShadowRoot`](https://developer.mozilla.org/en-US/docs/Web/API/ShadowRoot) attached to a descendant host element.

This utility first attempts a fast-path check using the native `parent.contains(child)` method. If that returns `false` and the child resides within a `ShadowRoot`, it traverses upward across both standard `parentNode` links and `ShadowRoot.host` boundaries until the parent container is matched or the top of the document tree is reached.

```ts
import { contains } from '@entry-ui/utilities/contains';

const container = document.querySelector('#container')!;
const button = container.querySelector('button')!;

// Standard light DOM containment check.
contains({ parent: container, child: button });
// Returns: true

// Shadow DOM containment check across a shadow host boundary.
const shadowChild = container.querySelector('custom-card')!.shadowRoot!.querySelector('span')!;
contains({ parent: container, child: shadowChild });
// Returns: true
```

## API reference

This section provides a detailed technical overview of the `contains` utility, its configuration properties, and its return values.

### Parameters

The `contains` function accepts a single configuration object as its parameter to define the ancestor container and target descendant element, where all properties are required and marked with an asterisk (`*`):

| Property  | Type      | Default | Description                                                                                                                                                                                                            |
| :-------- | :-------- | :------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `parent*` | `Element` | `—`     | The container `Element` suspected of enclosing the target child node. Serves as the ancestor boundary target for both native DOM containment checks and upward traversal across Shadow DOM host boundaries.            |
| `child*`  | `Element` | `—`     | The target `Element` to test for containment within the parent container. May reside either in the standard light DOM tree or encapsulated inside one or more nested `ShadowRoot` subtrees beneath the parent element. |

### Returns

The `contains` function returns a boolean indicating whether the parent element encloses the child element:

| Type      | Description                                                                                                                                                           |
| :-------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `boolean` | Returns `true` if `parent` contains `child` (in either the light DOM or across nested Shadow DOM boundaries) or if both refer to the same element; otherwise `false`. |
