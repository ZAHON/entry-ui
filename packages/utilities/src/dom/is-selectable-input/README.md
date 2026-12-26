# isSelectableInput

Verifies whether a given element is an HTML input element that supports text selection, with support for cross-realm environments.

[![Source](https://img.shields.io/badge/Source-GitHub-gray?logo=github)](https://github.com/ZAHON/entry-ui/tree/main/packages/utilities/src/dom/is-selectable-input)
[![Issue](https://img.shields.io/badge/Report-Issue-red?logo=github)](https://github.com/ZAHON/entry-ui/issues/new?title=[Entry%20UI%20Utilities%20isSelectableInput]%20Issue)

## Import

```ts
import { isSelectableInput } from '@entry-ui/utilities/is-selectable-input';
```

## Usage

The `isSelectableInput` utility provides a safe, cross-realm type guard for narrowing generic DOM `Element` references to text-selectable [`HTMLInputElement`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement) controls. Relying solely on `element instanceof HTMLInputElement` can produce false negatives when nodes originate from an `<iframe>` or separate window realm, while checking `"select" in element` alone returns `true` even for non-text controls such as checkboxes, radio buttons, or date pickers.

This utility first confirms that the node is a genuine `HTMLElement` instance across window and iframe boundaries, verifies that its uppercase `tagName` matches `"INPUT"`, and checks that its `type` property belongs to the set of text-selectable input types (`"text"`, `"search"`, `"url"`, `"tel"`, `"password"`, `"email"`, and `"number"`) before invoking [`select()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/select).

```ts
import { isSelectableInput } from '@entry-ui/utilities/is-selectable-input';

const input = document.querySelector('#username-input');

// Safely verify if a target element is a selectable HTMLInputElement.
if (input && isSelectableInput(input)) {
  // TypeScript narrows `input` to HTMLInputElement.
  input.select();
}
```

## API reference

This section provides a detailed technical overview of the `isSelectableInput` utility, its parameters, and its return values.

### Parameters

The `isSelectableInput` function accepts a single required parameter (marked with an asterisk `*`) representing the DOM element to evaluate:

| Parameter  | Type      | Default | Description                                                                                                                                                                                                  |
| :--------- | :-------- | :------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `element*` | `Element` | `—`     | The DOM `Element` to inspect. Verified as a genuine cross-realm `HTMLElement` instance before checking whether its `tagName` equals `"INPUT"` and its `type` matches a supported text-selectable input type. |

### Returns

The `isSelectableInput` function returns a boolean type predicate indicating whether the provided element is a selectable `HTMLInputElement`:

| Type                          | Description                                                                                                                                                                                                                                          |
| :---------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `element is HTMLInputElement` | Returns `true` if the element is a valid HTML `<input>` element with a `type` of `"text"`, `"search"`, `"url"`, `"tel"`, `"password"`, `"email"`, or `"number"` in either the current window or its owner window context; otherwise returns `false`. |
