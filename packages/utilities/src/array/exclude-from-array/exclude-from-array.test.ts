import { describe, expect, expectTypeOf, it } from 'vitest';
import { excludeFromArray } from '.';

describe('excludeFromArray', () => {
  it('should remove an item from the middle of the array', () => {
    expect(excludeFromArray({ array: [1, 2, 3, 4], item: 3 })).toStrictEqual([1, 2, 4]);
  });

  it('should remove the first element of the array', () => {
    expect(excludeFromArray({ array: [1, 2, 3], item: 1 })).toStrictEqual([2, 3]);
  });

  it('should remove the last element of the array', () => {
    expect(excludeFromArray({ array: [1, 2, 3], item: 3 })).toStrictEqual([1, 2]);
  });

  it('should return an empty array when the only element is removed', () => {
    expect(excludeFromArray({ array: [42], item: 42 })).toStrictEqual([]);
  });

  it('should preserve the relative order of the remaining elements', () => {
    expect(excludeFromArray({ array: ['a', 'b', 'c', 'd', 'e'], item: 'c' })).toStrictEqual(['a', 'b', 'd', 'e']);
  });

  it('should return an array that is one element shorter when the item is found', () => {
    const array = [1, 2, 3, 4, 5];

    expect(excludeFromArray({ array, item: 4 })).toHaveLength(array.length - 1);
  });

  it('should remove only the first occurrence when duplicates exist', () => {
    expect(excludeFromArray({ array: [1, 2, 3, 2, 4], item: 2 })).toStrictEqual([1, 3, 2, 4]);
  });

  it('should remove only one element when all elements are identical', () => {
    expect(excludeFromArray({ array: [7, 7, 7], item: 7 })).toStrictEqual([7, 7]);
  });

  it('should remove only the first of two adjacent duplicates', () => {
    expect(excludeFromArray({ array: ['x', 'y', 'y', 'z'], item: 'y' })).toStrictEqual(['x', 'y', 'z']);
  });

  it('should return an equal array when the item is not found', () => {
    expect(excludeFromArray({ array: ['a', 'b', 'c'], item: 'z' })).toStrictEqual(['a', 'b', 'c']);
  });

  it('should return a new array reference when the item is not found', () => {
    const array = [1, 2, 3];

    expect(excludeFromArray({ array, item: 99 })).not.toBe(array);
  });

  it('should return a new empty array when the source array is empty', () => {
    const array: number[] = [];
    const result = excludeFromArray({ array, item: 1 });

    expect(result).toStrictEqual([]);
    expect(result).not.toBe(array);
  });

  it('should not mutate the source array when the item is found', () => {
    const array = [1, 2, 3, 2, 4];
    const snapshot = [...array];

    excludeFromArray({ array, item: 2 });

    expect(array).toStrictEqual(snapshot);
  });

  it('should not mutate the source array when the item is not found', () => {
    const array = [1, 2, 3];
    const snapshot = [...array];

    excludeFromArray({ array, item: 99 });

    expect(array).toStrictEqual(snapshot);
  });

  it('should return a new array reference when the item is found', () => {
    const array = [1, 2, 3];

    expect(excludeFromArray({ array, item: 2 })).not.toBe(array);
  });

  it('should not mutate a frozen array', () => {
    const array = Object.freeze([1, 2, 3, 2]) as number[];

    expect(() => excludeFromArray({ array, item: 2 })).not.toThrow();
    expect(excludeFromArray({ array, item: 2 })).toStrictEqual([1, 3, 2]);
  });

  it('should use strict equality and not coerce types', () => {
    const array = [1, 2, 3] as Array<number | string>;

    expect(excludeFromArray({ array, item: '2' })).toStrictEqual([1, 2, 3]);
  });

  it('should remove an object only when the reference is identical', () => {
    const first = { id: 1 };
    const second = { id: 2 };

    expect(excludeFromArray({ array: [first, second], item: second })).toStrictEqual([first]);
  });

  it('should not remove a structurally equal object with a different reference', () => {
    const first = { id: 1 };
    const second = { id: 2 };

    const result = excludeFromArray({ array: [first, second], item: { id: 2 } });

    expect(result).toStrictEqual([first, second]);
  });

  it('should keep the same element references in the result (shallow copy)', () => {
    const first = { id: 1 };
    const second = { id: 2 };
    const third = { id: 3 };

    const result = excludeFromArray({ array: [first, second, third], item: second });

    expect(result[0]).toBe(first);
    expect(result[1]).toBe(third);
  });

  it('should not remove NaN because NaN is not strictly equal to itself', () => {
    const result = excludeFromArray({ array: [1, NaN, 3], item: NaN });

    expect(result).toHaveLength(3);
    expect(result[1]).toBeNaN();
  });

  it('should treat +0 and -0 as the same value', () => {
    expect(excludeFromArray({ array: [1, -0, 3], item: 0 })).toStrictEqual([1, 3]);
  });

  it('should remove null when null is the target item', () => {
    expect(excludeFromArray({ array: [1, null, 3], item: null })).toStrictEqual([1, 3]);
  });

  it('should remove undefined when undefined is the target item', () => {
    expect(excludeFromArray({ array: [1, undefined, 3], item: undefined })).toStrictEqual([1, 3]);
  });

  it('should remove falsy values such as 0, empty string and false', () => {
    expect(excludeFromArray({ array: [0, 1], item: 0 })).toStrictEqual([1]);
    expect(excludeFromArray({ array: ['', 'a'], item: '' })).toStrictEqual(['a']);
    expect(excludeFromArray({ array: [false, true], item: false })).toStrictEqual([true]);
  });

  it('should preserve undefined elements that are not the target item', () => {
    const result = excludeFromArray<number | undefined>({
      array: [1, undefined, 3],
      item: 3,
    });

    expect(result).toStrictEqual([1, undefined]);
  });

  it('should preserve undefined elements located after the removed item', () => {
    const result = excludeFromArray<number | undefined>({
      array: [1, 2, undefined, 4],
      item: 2,
    });

    expect(result).toStrictEqual([1, undefined, 4]);
  });

  it('should return a dense array without holes', () => {
    const result = excludeFromArray<number | undefined>({
      array: [1, undefined, 3, undefined, 5],
      item: 3,
    });

    expect(Object.keys(result)).toHaveLength(result.length);
  });

  it('should work with strings', () => {
    expect(excludeFromArray({ array: ['apple', 'banana', 'cherry'], item: 'banana' })).toStrictEqual([
      'apple',
      'cherry',
    ]);
  });

  it('should work with arrays of arrays using reference equality', () => {
    const a = [1];
    const b = [2];

    expect(excludeFromArray({ array: [a, b], item: a })).toStrictEqual([b]);
  });

  it('should work with symbols', () => {
    const a = Symbol('a');
    const b = Symbol('b');

    expect(excludeFromArray({ array: [a, b], item: a })).toStrictEqual([b]);
  });

  it('should handle large arrays correctly', () => {
    const size = 100_000;
    const array = Array.from({ length: size }, (_, index) => index);

    const result = excludeFromArray({ array, item: 50_000 });

    expect(result).toHaveLength(size - 1);
    expect(result[49_999]).toBe(49_999);
    expect(result[50_000]).toBe(50_001);
    expect(result.includes(50_000)).toBe(false);
  });

  it('should infer the result type from the provided array', () => {
    const result = excludeFromArray({ array: [1, 2, 3], item: 2 });

    expectTypeOf(result).toEqualTypeOf<number[]>();
  });

  it('should expose the Params type through the function namespace', () => {
    expectTypeOf<excludeFromArray.Params<string>>().toEqualTypeOf<{
      array: string[];
      item: string;
    }>();
  });
});
