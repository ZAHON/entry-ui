import { describe, expect, it } from 'vitest';
import { reverseArray } from '.';

describe('reverseArray', () => {
  it('should reverse the order of elements in a numeric array', () => {
    expect(reverseArray([1, 2, 3, 4])).toEqual([4, 3, 2, 1]);
  });

  it('should reverse the order of elements in an array of strings', () => {
    expect(reverseArray(['a', 'b', 'c'])).toEqual(['c', 'b', 'a']);
  });

  it('should reverse an array with an odd number of elements', () => {
    expect(reverseArray([1, 2, 3, 4, 5])).toEqual([5, 4, 3, 2, 1]);
  });

  it('should reverse an array with an even number of elements', () => {
    expect(reverseArray([1, 2, 3, 4, 5, 6])).toEqual([6, 5, 4, 3, 2, 1]);
  });

  it('should reverse an array with two elements', () => {
    expect(reverseArray([1, 2])).toEqual([2, 1]);
  });

  it('should return an array with the same single element when given a one-element array', () => {
    expect(reverseArray([42])).toEqual([42]);
  });

  it('should return an empty array when given an empty array', () => {
    expect(reverseArray([])).toEqual([]);
  });

  it('should preserve the length of the source array', () => {
    const source = [1, 2, 3, 4, 5, 6, 7];

    expect(reverseArray(source)).toHaveLength(source.length);
  });

  it('should keep duplicate values in their mirrored positions', () => {
    expect(reverseArray([1, 2, 2, 3, 1])).toEqual([1, 3, 2, 2, 1]);
  });

  it('should return the same sequence for a palindromic array', () => {
    expect(reverseArray([1, 2, 3, 2, 1])).toEqual([1, 2, 3, 2, 1]);
  });

  it('should return an array whose elements are all identical when every element is the same', () => {
    expect(reverseArray([7, 7, 7, 7])).toEqual([7, 7, 7, 7]);
  });

  it('should not mutate the source array', () => {
    const source = [1, 2, 3, 4];

    reverseArray(source);

    expect(source).toEqual([1, 2, 3, 4]);
  });

  it('should return a new array instance rather than the source array', () => {
    const source = [1, 2, 3];

    expect(reverseArray(source)).not.toBe(source);
  });

  it('should return a new array instance when given an empty array', () => {
    const source: number[] = [];

    expect(reverseArray(source)).not.toBe(source);
  });

  it('should return a new array instance on each call', () => {
    const source = [1, 2, 3];

    expect(reverseArray(source)).not.toBe(reverseArray(source));
  });

  it('should not affect the source array when the result is modified afterwards', () => {
    const source = [1, 2, 3];
    const result = reverseArray(source);

    result[0] = 99;
    result.push(100);

    expect(source).toEqual([1, 2, 3]);
  });

  it('should not affect the result when the source array is modified afterwards', () => {
    const source = [1, 2, 3];
    const result = reverseArray(source);

    source[0] = 99;
    source.push(100);

    expect(result).toEqual([3, 2, 1]);
  });

  it('should work with a frozen source array', () => {
    const source = Object.freeze([1, 2, 3]) as unknown as number[];

    expect(reverseArray(source)).toEqual([3, 2, 1]);
  });

  it('should return a regular, unfrozen array even when the source array is frozen', () => {
    const source = Object.freeze([1, 2, 3]) as unknown as number[];

    expect(Object.isFrozen(reverseArray(source))).toBe(false);
  });

  it('should preserve object references instead of cloning them', () => {
    const first = { id: 1 };
    const second = { id: 2 };
    const third = { id: 3 };

    const result = reverseArray([first, second, third]);

    expect(result[0]).toBe(third);
    expect(result[1]).toBe(second);
    expect(result[2]).toBe(first);
  });

  it('should not reverse nested arrays (shallow reversal only)', () => {
    const inner = [1, 2, 3];
    const result = reverseArray([inner, [4, 5, 6]]);

    expect(result[1]).toBe(inner);
    expect(result[1]).toEqual([1, 2, 3]);
    expect(result[0]).toEqual([4, 5, 6]);
  });

  it('should preserve function references', () => {
    const fnA = () => 'a';
    const fnB = () => 'b';

    const result = reverseArray([fnA, fnB]);

    expect(result[0]).toBe(fnB);
    expect(result[1]).toBe(fnA);
  });

  it('should preserve DOM node references', () => {
    const first = { nodeName: 'DIV' };
    const second = { nodeName: 'SPAN' };

    const result = reverseArray([first, second]);

    expect(result[0]).toBe(second);
    expect(result[1]).toBe(first);
  });

  it('should handle arrays containing `undefined` and `null` values', () => {
    expect(reverseArray([1, undefined, null, 2])).toEqual([2, null, undefined, 1]);
  });

  it('should handle arrays containing falsy values', () => {
    expect(reverseArray([0, '', false, NaN, null, undefined])).toEqual([undefined, null, NaN, false, '', 0]);
  });

  it('should handle arrays of mixed types', () => {
    const object = { key: 'value' };

    expect(reverseArray([1, 'two', true, object, null])).toEqual([null, object, true, 'two', 1]);
  });

  it('should handle arrays of booleans', () => {
    expect(reverseArray([true, false, false])).toEqual([false, false, true]);
  });

  it('should handle arrays of symbols while preserving their identity', () => {
    const a = Symbol('a');
    const b = Symbol('b');

    const result = reverseArray([a, b]);

    expect(result[0]).toBe(b);
    expect(result[1]).toBe(a);
  });

  it('should return the original sequence when applied twice', () => {
    const source = [1, 2, 3, 4, 5];

    expect(reverseArray(reverseArray(source))).toEqual(source);
  });

  it('should place the first element of the source at the last index of the result', () => {
    const source = ['first', 'middle', 'last'];
    const result = reverseArray(source);

    expect(result[result.length - 1]).toBe(source[0]);
    expect(result[0]).toBe(source[source.length - 1]);
  });

  it('should map every index i to the mirrored index length - 1 - i', () => {
    const source = [10, 20, 30, 40, 50, 60, 70];
    const result = reverseArray(source);

    source.forEach((value, index) => {
      expect(result[source.length - 1 - index]).toBe(value);
    });
  });

  it('should keep the same set of elements as the source', () => {
    const source = [5, 3, 8, 1, 9, 2];

    expect([...reverseArray(source)].sort()).toEqual([...source].sort());
  });

  it('should preserve the length of a sparse source array', () => {
    const source = new Array<number>(5);

    expect(reverseArray(source)).toHaveLength(5);
  });

  it('should convert holes in a sparse source array to `undefined` values', () => {
    const source = new Array<number>(3);

    source[0] = 1;
    source[2] = 3;

    expect(reverseArray(source)).toEqual([3, undefined, 1]);
  });

  it('should return a dense array without holes for a sparse source array', () => {
    const source = new Array<number>(4);

    source[1] = 1;

    const result = reverseArray(source);

    for (let i = 0; i < result.length; i++) {
      expect(i in result).toBe(true);
    }
  });

  it('should return an array of `undefined` values for a source array consisting only of holes', () => {
    const result = reverseArray(new Array<number>(3));

    expect(result).toEqual([undefined, undefined, undefined]);
    expect(0 in result).toBe(true);
  });

  it('should return a genuine `Array` instance', () => {
    const result = reverseArray([1, 2, 3]);

    expect(Array.isArray(result)).toBe(true);
    expect(result).toBeInstanceOf(Array);
  });

  it('should correctly reverse a large array', () => {
    const size = 100_000;
    const source = Array.from({ length: size }, (_, index) => index);

    const result = reverseArray(source);

    expect(result).toHaveLength(size);
    expect(result[0]).toBe(size - 1);
    expect(result[size - 1]).toBe(0);
    expect(result[Math.floor(size / 2)]).toBe(size - 1 - Math.floor(size / 2));
  });

  it('should leave a large source array unchanged', () => {
    const size = 10_000;
    const source = Array.from({ length: size }, (_, index) => index);
    const snapshot = [...source];

    reverseArray(source);

    expect(source).toEqual(snapshot);
  });
});
