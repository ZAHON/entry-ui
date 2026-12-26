# focusElement

Programmatically manages focus for a specific DOM element with extended configuration options.

[![Source](https://img.shields.io/badge/Source-GitHub-gray?logo=github)](https://github.com/ZAHON/entry-ui/tree/main/packages/utilities/src/dom/focus-element)
[![Issue](https://img.shields.io/badge/Report-Issue-red?logo=github)](https://github.com/ZAHON/entry-ui/issues/new?title=[Entry%20UI%20Utilities%20focusElement]%20Issue)

## Import

```ts
import { focusElement } from '@entry-ui/utilities/focus-element';
```

## Usage

The `focusElement` utility wraps the native [`HTMLElement.focus()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus) method to provide a unified interface for common focus-related tasks. It allows for precise control over visual indicators, scroll behavior, and text selection, ensuring a consistent user experience across different interaction patterns (e.g., switching between mouse and keyboard).

```ts
import { focusElement } from '@entry-ui/utilities/focus-element';

const input = document.querySelector<HTMLInputElement>('#search-input');

// Programmatically focus the input and select its text without triggering auto-scroll.
if (input) {
  focusElement({ element: input, preventScroll: true, select: true });
}
```

## API reference

This section provides a technical overview of the `focusElement` function and its configuration properties.

### Parameters

The `focusElement` function accepts a single configuration object as its parameter to define the target element and its focus behavior, where required properties are marked with an asterisk (`*`):

| Property        | Type                   | Default | Description                                                                                                                                                                                                                                          |
| :-------------- | :--------------------- | :------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `element*`      | `HTMLElement`          | `—`     | The target HTML element that should receive focus. This element will be focused using the native `HTMLElement.focus()` method.                                                                                                                       |
| `focusVisible`  | `boolean \| undefined` | `—`     | Whether the focus indicator (e.g., focus ring) should be visible. When omitted, the browser decides (usually based on the last input modality, like `:focus-visible` does for native focus). Pass `true` to force it, or `false` to force it hidden. |
| `preventScroll` | `boolean \| undefined` | `false` | Whether the browser should scroll the element into view after focusing. If set to `true`, it prevents the default scrolling behavior.                                                                                                                |
| `select`        | `boolean \| undefined` | `false` | Whether to select the text content within the element. Selection is only performed if the element is an `HTMLInputElement`, supports selection, and is not already the currently focused element.                                                    |

### Returns

The `focusElement` function is a void utility and does not return a value:

| Type   | Description                                                                                     |
| :----- | :---------------------------------------------------------------------------------------------- |
| `void` | Performs side effects (focus management and optional text selection) without returning a value. |
