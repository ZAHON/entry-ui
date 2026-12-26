import { describe, expect, it } from 'vitest';
import { SELECTABLE_INPUT_TYPES } from '.';

describe('SELECTABLE_INPUT_TYPES', () => {
  it('should contain exactly the selectable input types', () => {
    expect(SELECTABLE_INPUT_TYPES).toEqual(['text', 'search', 'url', 'tel', 'password', 'email', 'number']);
  });

  it.each(['button', 'checkbox', 'color', 'date', 'file', 'hidden', 'radio', 'range', 'submit'])(
    'should not contain the "%s" type',
    (type) => {
      expect(SELECTABLE_INPUT_TYPES).not.toContain(type);
    }
  );
});
