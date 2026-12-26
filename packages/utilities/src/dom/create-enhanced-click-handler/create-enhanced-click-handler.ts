import type { CreateEnhancedClickHandlerReturnValue } from './create-enhanced-click-handler.types';

/**
 * Creates an isolated, stateful enhanced click handler instance.
 *
 * This factory utility encapsulates pointer modality tracking and click resolution logic into paired
 * event handlers. It reconciles browser inconsistencies between `PointerEvent` and `MouseEvent` click
 * dispatches by recording pointer origins on `pointerdown`, detecting keyboard activations via event detail,
 * and clearing stored state after each click to prevent stale modality leaks.
 *
 * @example
 * ```ts
 * // Create a standalone enhanced click handler instance for tracking input modality.
 * const clickHandler = createEnhancedClickHandler(({ event, interactionType }) => {
 *   console.log("Activated via:", interactionType, event);
 * });
 *
 * const button = document.querySelector<HTMLButtonElement>("#submit-button");
 *
 * // Attach both handlers to the target interactive element.
 * if (button) {
 *   button.addEventListener("click", clickHandler.onClick);
 *   button.addEventListener("pointerdown", clickHandler.onPointerDown);
 * }
 * ```
 */
export const createEnhancedClickHandler = (
  onInteraction: (params: {
    event: MouseEvent | PointerEvent;
    interactionType: 'mouse' | 'touch' | 'pen' | 'keyboard' | '';
  }) => void
): CreateEnhancedClickHandlerReturnValue => {
  // Hold internal reference to the most recent pointer modality captured on `pointerdown`.
  // Initialized to an empty string (`""`) to represent an idle state with no pending pointer interaction.
  let lastInteractionType: 'mouse' | 'touch' | 'pen' | 'keyboard' | '' = '';

  // Click event handler that resolves the originating input modality and notifies the callback.
  // Prioritizes zero-detail keyboard detection and native `pointerType`, then resets fallback state.
  const handleClick = (event: MouseEvent | PointerEvent) => {
    // Check whether the click event carries a zero detail count, indicating a keyboard or programmatic activation.
    // Immediately routes the interaction as `"keyboard"` and bypasses pointer modality lookup.
    if (event.detail === 0) {
      // Invoke the user-provided interaction callback with `"keyboard"` as the resolved modality.
      // Delivers the original event object alongside the normalized keyboard interaction type.
      onInteraction({ event, interactionType: 'keyboard' });

      // Exit early after handling the keyboard activation to avoid redundant pointer checks.
      // Prevents falling through to fallback modality resolution and unnecessary state resets.
      return;
    }

    // Check whether the click event directly exposes a non-empty native `pointerType` property.
    // Prefers event-level pointer metadata over the previously stored fallback state when available.
    if ('pointerType' in event && event.pointerType) {
      // Invoke the user-provided interaction callback using the event's native `pointerType` value.
      // Casts the property to the supported interaction union type for strict type compatibility.
      onInteraction({ event, interactionType: event.pointerType as 'mouse' | 'touch' | 'pen' | 'keyboard' | '' });
    } else {
      // Invoke the user-provided interaction callback with the stored fallback interaction type.
      // Reports the pointer origin recorded on `pointerdown`, or `""` if no prior pointer event occurred.
      onInteraction({ event, interactionType: lastInteractionType });
    }

    // Reset the internal interaction tracker back to an empty string after resolving the click.
    // Prevents stale pointer metadata from leaking into subsequent clicks lacking native `pointerType`.
    lastInteractionType = '';
  };

  // Pointer down event handler that captures the originating pointer modality before a click fires.
  // Records `event.pointerType` for fallback resolution while skipping default-prevented events.
  const handlePointerDown = (event: PointerEvent) => {
    // Ignore pointer down events that were already canceled by another listener.
    // Prevents recording modality state for canceled pointer interactions.
    if (event.defaultPrevented) {
      // Exit early without updating the stored interaction type when the event is default-prevented.
      // Preserves the existing internal state until an uncanceled pointer interaction occurs.
      return;
    }

    // Capture the current pointer event's `pointerType` in internal closure state.
    // Retains the originating device modality for fallback lookup when the matching click event fires.
    lastInteractionType = event.pointerType as 'mouse' | 'touch' | 'pen' | '';
  };

  // Return the handler API exposing paired `onClick` and `onPointerDown` callbacks.
  // Encapsulates the internal interaction tracking state within a clean, stateful interface.
  return { onClick: handleClick, onPointerDown: handlePointerDown };
};

export namespace createEnhancedClickHandler {
  /**
   * Represents the handler API returned by the `createEnhancedClickHandler` factory utility.
   *
   * This interface defines the operational contract for managing an isolated, stateful click interaction
   * tracker. It encapsulates paired event handlers for recording pointer origins and resolving the
   * originating input modality during click activations across browsers.
   */
  export type ReturnValue = CreateEnhancedClickHandlerReturnValue;
}
