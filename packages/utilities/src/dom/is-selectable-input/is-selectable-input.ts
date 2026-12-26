import { isHTMLElement } from '@/dom/is-html-element';
import { SELECTABLE_INPUT_TYPES } from './_internal/selectable-input-types';

/**
 * Verifies whether a given element is an HTML input element that supports text selection, with support for cross-realm environments.
 *
 * This utility acts as a type guard that narrows a generic `Element` reference to `HTMLInputElement`.
 * It first confirms that the node is a genuine HTML element across window and iframe boundaries, verifies
 * that its uppercase `tagName` matches `"INPUT"`, and checks that its `type` property belongs to the set of
 * selectable input types (`"text"`, `"search"`, `"url"`, `"tel"`, `"password"`, `"email"`, and `"number"`)—excluding
 * non-text controls such as `"checkbox"`, `"radio"`, `"file"`, `"date"`, or `"color"` inputs.
 *
 * @example
 * ```ts
 * const input = document.querySelector("#username-input");
 *
 * // Safely verify if a target element is a selectable HTMLInputElement.
 * if (input && isSelectableInput(input)) {
 *   // Safe to invoke text selection methods on the narrowed HTMLInputElement.
 *   input.select();
 * }
 * ```
 */
export const isSelectableInput = (element: Element): element is HTMLInputElement => {
  // Confirm that the `element` is a genuine cross-realm `HTMLElement` instance before verifying
  // its uppercase `tagName` equals `"INPUT"` and checking its normalized `type` property against
  // the allowlist of text-selectable input types (`"text"`, `"search"`, `"url"`, `"tel"`, `"password"`, `"email"`, `"number"`).
  // Casting `element` to `HTMLInputElement` after the `tagName` check grants safe access to `type`
  // while excluding non-selectable controls (such as `"checkbox"`, `"radio"`, `"date"`, or `"color"`) and
  // narrowing the TypeScript type to `HTMLInputElement`.
  return (
    isHTMLElement(element) &&
    element.tagName === 'INPUT' &&
    (SELECTABLE_INPUT_TYPES as readonly string[]).includes((element as HTMLInputElement).type)
  );
};
