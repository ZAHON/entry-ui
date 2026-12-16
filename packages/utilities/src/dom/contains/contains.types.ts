/**
 * Represents the configuration parameters required by the `contains` utility.
 *
 * This interface defines the essential DOM element references needed to evaluate whether
 * a target descendant element resides within a given parent container. It enforces type
 * safety and supports shadow-piercing containment checks by pairing an ancestor container
 * element with a candidate descendant element.
 */
export interface ContainsParams {
  /**
   * The container `Element` suspected of enclosing the target child node.
   * Serves as the ancestor boundary target for both native DOM containment checks
   * and upward traversal across Shadow DOM host boundaries.
   */
  parent: Element;

  /**
   * The target `Element` to test for containment within the parent container.
   * May reside either in the standard light DOM tree or encapsulated inside one
   * or more nested `ShadowRoot` subtrees beneath the parent element.
   */
  child: Element;
}
