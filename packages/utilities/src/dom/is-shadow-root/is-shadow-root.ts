import { hasWindow } from '@/dom/has-window';
import { getWindow } from '@/dom/get-window';

/**
 * Verifies whether a given value is a valid ShadowRoot instance, with support for cross-realm environments.
 *
 * This utility provides a cross-realm safe check to determine if a value is a DOM `ShadowRoot`.
 * It first ensures a browser window environment and the global `ShadowRoot` constructor are available,
 * then checks the instance against both the current global `ShadowRoot` and the `ShadowRoot` constructor
 * resolved from the node's owner window context. This prevents false negatives when shadow roots are
 * passed between different frames or windows.
 *
 * @example
 * ```ts
 * const host = document.querySelector("#my-component");
 * const root = host?.shadowRoot;
 *
 * // Safely verify if a target value is a valid ShadowRoot (even across iframes).
 * if (isShadowRoot(root)) {
 *   // Safe to access ShadowRoot properties such as `host`, `mode`, or `activeElement`.
 * }
 * ```
 */
export const isShadowRoot = (value: unknown): value is ShadowRoot => {
  // Immediately return `false` in non-browser (SSR) contexts or environments where the
  // `ShadowRoot` constructor is unavailable, guarding against `ReferenceError` exceptions.
  if (!hasWindow() || typeof ShadowRoot === 'undefined') {
    // Short-circuit early since a valid `ShadowRoot` instance cannot exist without an
    // active browser window exposing the `ShadowRoot` global interface.
    return false;
  }

  // Validate the target `value` against the current execution context's global `ShadowRoot` constructor,
  // falling back to the `ShadowRoot` constructor resolved from the node's specific owner window context.
  // The `value as Node | null | undefined` assertion satisfies `getWindow`'s parameter type safely at runtime:
  // because `getWindow` uses optional chaining (`node?.ownerDocument?.defaultView`), passing an `unknown`
  // non-node object or primitive simply falls back to the global `window` without throwing an error.
  return value instanceof ShadowRoot || value instanceof getWindow(value as Node | null | undefined).ShadowRoot;
};
