# createEnhancedClickHandler

Creates an isolated, stateful enhanced click handler instance.

[![Source](https://img.shields.io/badge/Source-GitHub-gray?logo=github)](https://github.com/ZAHON/entry-ui/tree/main/packages/utilities/src/dom/create-enhanced-click-handler)
[![Issue](https://img.shields.io/badge/Report-Issue-red?logo=github)](https://github.com/ZAHON/entry-ui/issues/new?title=[Entry%20UI%20Utilities%20createEnhancedClickHandler]%20Issue)

## Import

```ts
import { createEnhancedClickHandler } from '@entry-ui/utilities/create-enhanced-click-handler';
```

## Usage

The `createEnhancedClickHandler` utility reconciles browser differences in how click events expose their originating input device. While some browsers dispatch [`PointerEvent`](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent) instances with a populated `pointerType` property on click, others emit a plain [`MouseEvent`](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent) without pointer metadata.

This factory returns a pair of stateful `onPointerDown` and `onClick` handlers. When attached to an interactive element, `onPointerDown` captures `event.pointerType` (ignoring events canceled via [`event.preventDefault()`](https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault)) for fallback resolution. On click, `onClick` resolves `interactionType` as `"keyboard"` when `event.detail === 0` (which typically indicates keyboard or programmatic activation) and returns early, prefers a non-empty `event.pointerType` when present on the click event, or falls back to the stored pointer modality before resetting the internal state to `""`.

```ts
import { createEnhancedClickHandler } from '@entry-ui/utilities/create-enhanced-click-handler';

// Create a standalone enhanced click handler instance for tracking input modality.
const clickHandler = createEnhancedClickHandler(({ event, interactionType }) => {
  console.log('Activated via:', interactionType, event);
});

const button = document.querySelector<HTMLButtonElement>('#submit-button');

// Attach both handlers to the target interactive element.
if (button) {
  button.addEventListener('click', clickHandler.onClick);
  button.addEventListener('pointerdown', clickHandler.onPointerDown);
}
```

## API reference

This section provides a detailed technical overview of the `createEnhancedClickHandler` utility, its parameters, and its return value.

### Parameters

The `createEnhancedClickHandler` function accepts a single required callback parameter (marked with an asterisk `*`) invoked when a click interaction is resolved:

| Parameter        | Type                                                                                                                        | Default | Description                                                                                                                                                                                                                                           |
| :--------------- | :-------------------------------------------------------------------------------------------------------------------------- | :------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `onInteraction*` | `(params: { event: MouseEvent \| PointerEvent; interactionType: "mouse" \| "touch" \| "pen" \| "keyboard" \| "" }) => void` | `—`     | Callback invoked for each click activation with the original DOM `event` (`MouseEvent` or `PointerEvent`) and the resolved `interactionType` (`"mouse"`, `"touch"`, `"pen"`, `"keyboard"`, or `""` when no originating modality could be determined). |

### Returns

The `createEnhancedClickHandler` function returns an object containing paired event handlers:

| Property        | Type                                          | Description                                                                                                                                                                                                                                                                                                        |
| :-------------- | :-------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `onClick`       | `(event: MouseEvent \| PointerEvent) => void` | Processes a click event to determine the originating input modality and invoke the interaction callback. Identifies zero-detail events as keyboard activations, prefers native `pointerType` metadata when present on the event object, and falls back to the stored pointer type before resetting internal state. |
| `onPointerDown` | `(event: PointerEvent) => void`               | Records the originating pointer modality when a pointer interaction begins prior to a click event. Captures `event.pointerType` for subsequent fallback resolution in `onClick` while ignoring events that have already been canceled via `event.preventDefault()`.                                                |
