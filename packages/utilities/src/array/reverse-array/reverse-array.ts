/**
 * Creates a shallow copy of an array with its elements arranged in reverse order.
 *
 * This utility returns a new collection without modifying the original source array.
 * Every element is mapped to its mirrored position from the end of the array, preserving
 * element references while inverting their sequence; if an empty array is provided, a new
 * empty array instance is returned.
 *
 * @example
 * ```ts
 * // Reverse the order of elements in a numeric array.
 * reverseArray([1, 2, 3, 4]);
 * // Returns: [4, 3, 2, 1]
 *
 * // Reverse an array of strings without mutating the original.
 * reverseArray(["a", "b", "c"]);
 * // Returns: ["c", "b", "a"]
 *
 * // Return a new empty array when given an empty input.
 * reverseArray([]);
 * // Returns: []
 * ```
 */
export const reverseArray = <T>(array: T[]) => {
  // Cache the source array length upfront to avoid repeated property lookups
  // on every loop condition check, allowing the JIT compiler to optimize bounds checks.
  const arrayLength = array.length;

  // Pre-allocate the destination array with the exact target capacity so the engine
  // initializes a dense fixed-size buffer without incremental reallocations.
  const result = new Array<T>(arrayLength);

  // Cache the highest valid zero-based index outside the loop body so mirrored
  // destination offsets can be calculated with a single subtraction per iteration.
  const lastIndex = arrayLength - 1;

  // Iterate using a classic index-based `for` loop rather than `for...of` or array methods.
  // This avoids iterator protocol overhead and intermediate iterator allocations across
  // both small and large collections.
  for (let i = 0; i < arrayLength; i++) {
    // Read the element at the current forward index and write it directly into its
    // mirrored slot from the tail end; the type assertion satisfies strict indexed access
    // checks since `i` is strictly bounded within `[0, arrayLength - 1]`.
    result[lastIndex - i] = array[i] as T;
  }

  // Return the newly populated dense array containing all elements in reverse order
  // while leaving the original source array completely unmodified.
  return result;
};
