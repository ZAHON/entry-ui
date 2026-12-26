# reverseArray

Creates a shallow copy of an array with its elements arranged in reverse order.

[![Source](https://img.shields.io/badge/Source-GitHub-gray?logo=github)](https://github.com/ZAHON/entry-ui/tree/main/packages/utilities/src/array/reverse-array)
[![Issue](https://img.shields.io/badge/Report-Issue-red?logo=github)](https://github.com/ZAHON/entry-ui/issues/new?title=[Entry%20UI%20Utilities%20reverseArray]%20Issue)

## Import

```ts
import { reverseArray } from '@entry-ui/utilities/reverse-array';
```

## Usage

The `reverseArray` utility provides an immutable alternative to the standard [`Array.prototype.reverse()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reverse) method. While the native method mutates the target array in place, `reverseArray` returns a fresh shallow copy without modifying the original source collection.

Every element is mapped to its mirrored position from the end of the array, preserving element references while inverting their sequence. If an empty array is provided, a new empty array instance is returned to maintain reference immutability.

```ts
import { reverseArray } from '@entry-ui/utilities/reverse-array';

// Reverse the order of elements in a numeric array.
const numbers = reverseArray([1, 2, 3, 4]);
// Returns: [4, 3, 2, 1]

// Reverse an array of strings without mutating the original.
const letters = reverseArray(['a', 'b', 'c']);
// Returns: ["c", "b", "a"]

// Return a new empty array when given an empty input.
const empty = reverseArray([]);
// Returns: []
```

## API reference

This section provides a detailed technical overview of the `reverseArray` utility, its parameters, and its return values.

### Parameters

The `reverseArray` function accepts a single required parameter (marked with an asterisk `*`) representing the source collection:

| Parameter | Type  | Default | Description                                                                                                                                               |
| :-------- | :---- | :------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `array*`  | `T[]` | `—`     | The source array whose elements will be arranged in reverse order. This array remains completely unmodified as the function returns a new array instance. |

### Returns

The `reverseArray` function returns a new array with its elements arranged in reverse order:

| Type  | Description                                                                                                                               |
| :---- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| `T[]` | Returns a fresh shallow copy of the source array with its elements in reverse order, or a new empty array instance if the input is empty. |
