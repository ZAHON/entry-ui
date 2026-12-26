import type { ContainsParams } from './contains.types';
import { isShadowRoot } from '@/dom/is-shadow-root';

/**
 * Determines whether a parent element contains a target child element, including across Shadow DOM boundaries.
 *
 * This utility extends the native `Node.prototype.contains()` behavior to support elements encapsulated
 * within Shadow DOM subtrees. It first attempts a fast-path check using the browser's native `contains`
 * method, which handles standard light DOM hierarchies and same-root nodes in C++. If that returns `false`
 * and the child resides inside a `ShadowRoot`, it traverses upward across both standard `parentNode` links
 * and `ShadowRoot.host` boundaries until the parent container is found or the document root is reached.
 *
 * @example
 * ```ts
 * const container = document.querySelector("#container")!;
 * const button = container.querySelector("button")!;
 *
 * // Standard light DOM containment check.
 * contains({ parent: container, child: button });
 * // Returns: true
 *
 * // Shadow DOM containment check across a shadow host boundary.
 * const shadowChild = container.querySelector("custom-card")!.shadowRoot!.querySelector("span")!;
 * contains({ parent: container, child: shadowChild });
 * // Returns: true
 * ```
 */
export const contains = (params: ContainsParams) => {
  const { parent, child } = params;

  // Attempt the native `Element.prototype.contains` check first as a fast path.
  // The built-in method runs natively in C++ and resolves standard light DOM ancestry
  // as well as nodes sharing the same `ShadowRoot` without manual JavaScript traversal.
  if (parent.contains(child)) {
    // Short-circuit immediately when native containment succeeds, avoiding root node
    // resolution and iterative ancestor traversal across the DOM tree.
    return true;
  }

  // Resolve the root node of the child element using optional chaining for defensive safety.
  // Because native `contains()` returns `false` across Shadow DOM encapsulation boundaries,
  // inspecting the root node reveals whether `child` is hosted inside a `ShadowRoot`.
  const rootNode = child.getRootNode?.();

  // Fall back to manual shadow-piercing ancestor traversal when the child's root is a valid
  // `ShadowRoot` (verified safely across frames and realms via `isShadowRoot`).
  if (rootNode && isShadowRoot(rootNode)) {
    // Start walking upward from the target `child` node toward the top-level document,
    // crossing any intermediate `ShadowRoot` host boundaries along the ancestor chain.
    let next = child;

    // Continue stepping up the combined light and shadow DOM hierarchy until either the
    // target `parent` is matched or the top of the tree (`null`) is reached.
    while (next) {
      // Check whether the current node in the traversal chain matches the target `parent`
      // element by strict reference equality (also covering direct self-containment).
      if (parent === next) {
        // Short-circuit and confirm containment as soon as the `parent` container is
        // encountered along the shadow-piercing ancestor path.
        return true;
      }

      // Advance to the immediate `parentNode` within the current tree; once traversal hits
      // a `ShadowRoot` boundary (where `parentNode` is `null`), jump across to its `host`
      // element in the enclosing DOM tree to continue the upward search.
      next = (next.parentNode as Element) || (next as unknown as ShadowRoot).host;
    }
  }

  // Return `false` once both the fast native check and any applicable shadow-piercing
  // ancestor traversal complete without encountering the specified `parent` element.
  return false;
};

export namespace contains {
  /**
   * Represents the configuration parameters required by the `contains` utility.
   *
   * This interface defines the essential DOM element references needed to evaluate whether
   * a target descendant element resides within a given parent container. It enforces type
   * safety and supports shadow-piercing containment checks by pairing an ancestor container
   * element with a candidate descendant element.
   */
  export type Params = ContainsParams;
}
