/**
 * Represents the configuration parameters required by the `excludeFromArray` utility.
 *
 * This interface defines the essential input fields needed to remove the first occurrence
 * of a target element from a generic collection. It enforces type safety and immutability
 * across the operation by pairing a source array with a specific item to omit.
 */
export interface ExcludeFromArrayParams<T> {
  /**
   * The source array from which the item will be excluded.
   * This array remains unmodified as the function returns a new array instance.
   */
  array: T[];

  /**
   * The target element to omit from the resulting array.
   * Only the first occurrence matching by strict equality (`===`) will be removed,
   * while all remaining elements preserve their original relative order.
   */
  item: T;
}
