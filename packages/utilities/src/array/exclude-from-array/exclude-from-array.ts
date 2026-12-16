import type { ExcludeFromArrayParams } from './exclude-from-array.types';

/**
 * Creates a shallow copy of an array excluding the first occurrence of a specific item.
 *
 * This utility returns a new collection without modifying the original source array.
 * If the target item is found, only its first match is omitted from the resulting array;
 * if the item is not present, an exact duplicate of the original array is returned.
 *
 * @example
 * ```ts
 * // Omit the first occurrence of a matching item.
 * excludeFromArray({ array: [1, 2, 3, 2, 4], item: 2 });
 * // Returns: [1, 3, 2, 4]
 *
 * // Return a shallow copy if the item is not found.
 * excludeFromArray({ array: ["a", "b", "c"], item: "z" });
 * // Returns: ["a", "b", "c"]
 * ```
 */
export const excludeFromArray = <T>(params: ExcludeFromArrayParams<T>) => {
  const { array, item } = params;

  // Cache the original array length to prevent repeated property lookups on the object
  // prototype within the loop boundary, maximizing execution efficiency.
  const arrayLength = array.length;

  // Perform an initial linear search to determine the exact zero-based index of the target item.
  // This value serves a critical dual purpose: it acts as an immediate early-exit trigger if no match
  // is found, and establishes the exact pivot boundary where index shifting must begin during the copy phase.
  const targetIndex = array.indexOf(item);

  // Check whether the linear search returned the `-1` sentinel value, indicating that
  // the target item does not exist in the source collection and no elements need to be omitted.
  if (targetIndex === -1) {
    // Short-circuit before the `N - 1` allocation loop and return a fresh shallow copy via `slice()`.
    // Returning a distinct array reference preserves the utility's immutability contract so callers
    // can consistently rely on receiving a new collection instance even when nothing is removed.
    return array.slice();
  }

  // Pre-allocate memory for the resulting array with a fixed length of exactly `N - 1`.
  // We explicitly cast the initial sparse collection to `T[]` to satisfy strict null checks;
  // the subsequent loop guarantees every single slot will be populated before returning.
  const result = new Array<T>(arrayLength - 1) as T[];

  // We utilize a classic index-based loop here instead of high-level array iterators.
  // This approach yields maximum execution speed and completely bypasses the creation
  // of temporal iterator objects or intermediate sub-arrays in the memory heap.
  for (let i = 0; i < arrayLength; i++) {
    // We isolate the element access into a local variable. The fallback assignment
    // or assertion isn't needed for runtime performance, but it provides a clear hint
    // to TypeScript that we are safely operating within bounds during this iteration.
    const currentItem = array[i] as T;

    // Segment the execution flow based on our position relative to the exclusion boundary.
    // Iterations occurring before the target index require zero offset adjustments.
    if (i < targetIndex) {
      // Elements preceding the target index maintain a one-to-one positional mapping.
      // They are mirrored directly into the identical slots of the destination array,
      // as no index adjustments are required prior to encountering the exclusion pivot.
      result[i] = currentItem;
    } else if (i > targetIndex) {
      // Elements located after the target are shifted backward by exactly one index,
      // effectively leaving the unneeded item out of the newly generated array structure.
      result[i - 1] = currentItem;
    }
  }

  // Return the newly constructed, fully populated array structure. The continuous index allocation
  // ensures the engine treats it as a dense array, maximizing downstream iteration performance.
  return result;
};

export namespace excludeFromArray {
  /**
   * Represents the configuration parameters required by the `excludeFromArray` utility.
   *
   * This interface defines the essential input fields needed to remove the first occurrence
   * of a target element from a generic collection. It enforces type safety and immutability
   * across the operation by pairing a source array with a specific item to omit.
   */
  export type Params<T> = ExcludeFromArrayParams<T>;
}
