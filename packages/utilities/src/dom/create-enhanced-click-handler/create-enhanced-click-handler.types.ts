/**
 * Represents the handler API returned by the `createEnhancedClickHandler` factory utility.
 *
 * This interface defines the operational contract for managing an isolated, stateful click interaction
 * tracker. It encapsulates paired event handlers for recording pointer origins and resolving the
 * originating input modality during click activations across browsers.
 */
export interface CreateEnhancedClickHandlerReturnValue {
  /**
   * Processes a click event to determine the originating input modality and invoke the interaction callback.
   * Identifies zero-detail events as keyboard activations, prefers native `pointerType` metadata when present
   * on the event object, and falls back to the stored pointer type before resetting internal state.
   */
  onClick: (event: MouseEvent | PointerEvent) => void;

  /**
   * Records the originating pointer modality when a pointer interaction begins prior to a click event.
   * Captures `event.pointerType` for subsequent fallback resolution in `onClick` while ignoring events
   * that have already been canceled via `event.preventDefault()`.
   */
  onPointerDown: (event: PointerEvent) => void;
}
