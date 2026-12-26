/**
 * An internal constant listing the HTML `<input>` types treated as selectable.
 *
 * Defines a readonly tuple of input `type` attribute values used for runtime validation.
 * Declaring the list with `as const` preserves the literal string types and avoids
 * allocating a new array on each check.
 */
export const SELECTABLE_INPUT_TYPES = ['text', 'search', 'url', 'tel', 'password', 'email', 'number'] as const;
