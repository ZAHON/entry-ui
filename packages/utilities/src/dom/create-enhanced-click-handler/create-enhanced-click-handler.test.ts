import { beforeEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import { createEnhancedClickHandler } from '.';

describe('createEnhancedClickHandler', () => {
  const onInteraction = vi.fn();
  let handler: createEnhancedClickHandler.ReturnValue;

  const createClickEvent = (detail = 1, pointerType?: string) =>
    ({ detail, ...(pointerType !== undefined && { pointerType }) }) as unknown as PointerEvent;

  const createPointerDownEvent = (pointerType: string, defaultPrevented = false) =>
    ({ pointerType, defaultPrevented }) as unknown as PointerEvent;

  beforeEach(() => {
    onInteraction.mockReset();
    handler = createEnhancedClickHandler(onInteraction);
  });

  it('should return onClick and onPointerDown handlers', () => {
    expect(handler).toEqual({
      onClick: expect.any(Function),
      onPointerDown: expect.any(Function),
    });
  });

  it('should expose a ReturnValue type matching the return value interface', () => {
    expectTypeOf<createEnhancedClickHandler.ReturnValue>().toEqualTypeOf<createEnhancedClickHandler.ReturnValue>();
  });

  it('should not invoke the callback on pointer down', () => {
    handler.onPointerDown(createPointerDownEvent('mouse'));

    expect(onInteraction).not.toHaveBeenCalled();
  });

  it('should invoke the callback exactly once with the original click event', () => {
    const event = createClickEvent(1, 'mouse');

    handler.onClick(event);

    expect(onInteraction).toHaveBeenCalledExactlyOnceWith({ event, interactionType: 'mouse' });
    expect(onInteraction.mock.calls[0][0].event).toBe(event);
  });

  it('should report keyboard when the click detail is zero', () => {
    const event = createClickEvent(0);

    handler.onClick(event);

    expect(onInteraction).toHaveBeenCalledExactlyOnceWith({ event, interactionType: 'keyboard' });
  });

  it.each(['', 'mouse', 'touch', 'pen'])(
    'should report keyboard for a zero detail click even when pointerType is "%s"',
    (pointerType) => {
      handler.onPointerDown(createPointerDownEvent('touch'));

      handler.onClick(createClickEvent(0, pointerType));

      expect(onInteraction).toHaveBeenLastCalledWith(expect.objectContaining({ interactionType: 'keyboard' }));
    }
  );

  it.each(['mouse', 'touch', 'pen'])('should report the native "%s" pointerType of the click event', (pointerType) => {
    handler.onClick(createClickEvent(1, pointerType));

    expect(onInteraction).toHaveBeenLastCalledWith(expect.objectContaining({ interactionType: pointerType }));
  });

  it.each(['mouse', 'touch', 'pen'])(
    'should fall back to the stored "%s" type when the click has no pointerType',
    (pointerType) => {
      handler.onPointerDown(createPointerDownEvent(pointerType));

      handler.onClick(createClickEvent());

      expect(onInteraction).toHaveBeenLastCalledWith(expect.objectContaining({ interactionType: pointerType }));
    }
  );

  it('should fall back to the stored type when the click pointerType is empty', () => {
    handler.onPointerDown(createPointerDownEvent('pen'));

    handler.onClick(createClickEvent(1, ''));

    expect(onInteraction).toHaveBeenLastCalledWith(expect.objectContaining({ interactionType: 'pen' }));
  });

  it('should prefer the native pointerType over the stored type', () => {
    handler.onPointerDown(createPointerDownEvent('touch'));

    handler.onClick(createClickEvent(1, 'mouse'));

    expect(onInteraction).toHaveBeenLastCalledWith(expect.objectContaining({ interactionType: 'mouse' }));
  });

  it('should report an empty type when there was no prior pointer down', () => {
    handler.onClick(createClickEvent());

    expect(onInteraction).toHaveBeenLastCalledWith(expect.objectContaining({ interactionType: '' }));
  });

  it('should use the type from the most recent pointer down', () => {
    handler.onPointerDown(createPointerDownEvent('mouse'));
    handler.onPointerDown(createPointerDownEvent('touch'));

    handler.onClick(createClickEvent());

    expect(onInteraction).toHaveBeenLastCalledWith(expect.objectContaining({ interactionType: 'touch' }));
  });

  it('should ignore a default-prevented pointer down', () => {
    handler.onPointerDown(createPointerDownEvent('touch', true));

    handler.onClick(createClickEvent());

    expect(onInteraction).toHaveBeenLastCalledWith(expect.objectContaining({ interactionType: '' }));
  });

  it('should preserve the stored type when a later pointer down is default-prevented', () => {
    handler.onPointerDown(createPointerDownEvent('pen'));
    handler.onPointerDown(createPointerDownEvent('touch', true));

    handler.onClick(createClickEvent());

    expect(onInteraction).toHaveBeenLastCalledWith(expect.objectContaining({ interactionType: 'pen' }));
  });

  it.each([undefined, 'mouse'])(
    'should reset the stored type after a pointer click with native pointerType %s',
    (nativeType) => {
      handler.onPointerDown(createPointerDownEvent('touch'));
      handler.onClick(createClickEvent(1, nativeType));

      handler.onClick(createClickEvent());

      expect(onInteraction).toHaveBeenLastCalledWith(expect.objectContaining({ interactionType: '' }));
    }
  );

  // Documents current behaviour: the keyboard branch returns before the reset.
  it('should keep the stored type after a keyboard click', () => {
    handler.onPointerDown(createPointerDownEvent('touch'));
    handler.onClick(createClickEvent(0));

    handler.onClick(createClickEvent());

    expect(onInteraction).toHaveBeenLastCalledWith(expect.objectContaining({ interactionType: 'touch' }));
  });

  it('should keep the state of separate instances isolated', () => {
    const otherOnInteraction = vi.fn();
    const otherHandler = createEnhancedClickHandler(otherOnInteraction);
    handler.onPointerDown(createPointerDownEvent('touch'));

    otherHandler.onClick(createClickEvent());

    expect(otherOnInteraction).toHaveBeenLastCalledWith(expect.objectContaining({ interactionType: '' }));
    expect(onInteraction).not.toHaveBeenCalled();
  });
});
