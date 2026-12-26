# excludeFromArray

Creates a shallow copy of an array excluding the first occurrence of a specific item.

[![Source](https://img.shields.io/badge/Source-GitHub-gray?logo=github)](https://github.com/ZAHON/entry-ui/tree/main/packages/utilities/src/array/exclude-from-array)
[![Issue](https://img.shields.io/badge/Report-Issue-red?logo=github)](https://github.com/ZAHON/entry-ui/issues/new?title=[Entry%20UI%20Utilities%20excludeFromArray]%20Issue)

## Import

```ts
import { excludeFromArray } from '@entry-ui/utilities/exclude-from-array';
```

## Usage

The `excludeFromArray` utility returns a new collection without modifying the original source array. It performs an immutable extraction by locating the first match of the target item and omitting it from the generated array.

If the specified item is found, only its first occurrence is removed, leaving any subsequent identical items intact. If the item does not exist within the collection, an exact shallow copy of the original array is returned to maintain reference immutability.

```ts
import { excludeFromArray } from '@entry-ui/utilities/exclude-from-array';

// Omit the first occurrence of a matching item.
const numbers = excludeFromArray({ array: [1, 2, 3, 2, 4], item: 2 });
// Returns: [1, 3, 2, 4]

// Return a shallow copy if the item is not found.
const letters = excludeFromArray({ array: ['a', 'b', 'c'], item: 'z' });
// Returns: ["a", "b", "c"]
```

## API reference

This section provides a detailed technical overview of the `excludeFromArray` utility, its configuration properties, and its return values.

### Parameters

The `excludeFromArray` function accepts a single configuration object as its parameter to define the source collection and exclusion target, where all properties are required and marked with an asterisk (`*`):

| Property | Type  | Default | Description                                                                                                                                                                                              |
| :------- | :---- | :------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `array*` | `T[]` | `—`     | The source array from which the item will be excluded. This array remains unmodified as the function returns a new array instance.                                                                       |
| `item*`  | `T`   | `—`     | The target element to omit from the resulting array. Only the first occurrence matching by strict equality (`===`) will be removed, while all remaining elements preserve their original relative order. |

### Returns

The `excludeFromArray` function returns a new array with the first occurrence of the target item omitted:

| Type  | Description                                                                                                                              |
| :---- | :--------------------------------------------------------------------------------------------------------------------------------------- |
| `T[]` | Returns a fresh shallow copy of the array with the first occurrence of `item` excluded, or a shallow duplicate if `item` is not present. |
