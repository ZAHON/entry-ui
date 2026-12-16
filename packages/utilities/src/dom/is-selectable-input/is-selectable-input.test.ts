import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import { isSelectableInput } from '.';

describe('isSelectableInput', () => {
  const createInput = (type?: string): HTMLInputElement => {
    const input = document.createElement('input');

    if (type !== undefined) {
      input.setAttribute('type', type);
    }

    return input;
  };

  const createIframe = (): HTMLIFrameElement => {
    const iframe = document.createElement('iframe');

    document.body.appendChild(iframe);

    return iframe;
  };

  afterEach(() => {
    document.body.innerHTML = '';
    vi.unstubAllGlobals();
  });

  it.each(['text', 'search', 'url', 'tel', 'password', 'email', 'number'])(
    'should return true for an input with type "%s"',
    (type) => {
      expect(isSelectableInput(createInput(type))).toBe(true);
    }
  );

  it('should return true for an input without a type attribute', () => {
    const input = createInput();

    expect(input.type).toBe('text');
    expect(isSelectableInput(input)).toBe(true);
  });

  it('should return true for an input with an empty type attribute', () => {
    const input = createInput('');

    expect(input.type).toBe('text');
    expect(isSelectableInput(input)).toBe(true);
  });

  it('should return true for an input with an unknown type that falls back to text', () => {
    const input = createInput('unknown-type');

    expect(input.type).toBe('text');
    expect(isSelectableInput(input)).toBe(true);
  });

  it.each(['TEXT', 'Password', 'EMAIL', 'Number', 'sEaRcH'])(
    'should return true for an input with type attribute "%s" regardless of casing',
    (type) => {
      expect(isSelectableInput(createInput(type))).toBe(true);
    }
  );

  it('should return true for an input whose type was assigned through the property', () => {
    const input = document.createElement('input');

    input.type = 'email';

    expect(isSelectableInput(input)).toBe(true);
  });

  it('should return true for an input created with createElement', () => {
    expect(isSelectableInput(document.createElement('input'))).toBe(true);
  });

  it('should return true for an input with a different tagName casing in createElement', () => {
    expect(isSelectableInput(document.createElement('INPUT'))).toBe(true);
    expect(isSelectableInput(document.createElement('Input'))).toBe(true);
  });

  it.each([
    'date',
    'time',
    'datetime-local',
    'month',
    'week',
    'color',
    'range',
    'checkbox',
    'radio',
    'file',
    'hidden',
    'button',
    'submit',
    'reset',
    'image',
  ])('should return false for an input with type "%s"', (type) => {
    expect(isSelectableInput(createInput(type))).toBe(false);
  });

  it.each(['CHECKBOX', 'Radio', 'DATE', 'Color'])(
    'should return false for an input with type attribute "%s" regardless of casing',
    (type) => {
      expect(isSelectableInput(createInput(type))).toBe(false);
    }
  );

  it('should return false for a non-selectable input whose type was assigned through the property', () => {
    const input = document.createElement('input');

    input.type = 'checkbox';

    expect(isSelectableInput(input)).toBe(false);
  });

  it('should reflect type changes between calls', () => {
    const input = createInput('text');

    expect(isSelectableInput(input)).toBe(true);

    input.type = 'checkbox';

    expect(isSelectableInput(input)).toBe(false);

    input.type = 'number';

    expect(isSelectableInput(input)).toBe(true);
  });

  it('should return false after the type attribute is changed to a non-selectable value', () => {
    const input = createInput('email');

    expect(isSelectableInput(input)).toBe(true);

    input.setAttribute('type', 'date');

    expect(isSelectableInput(input)).toBe(false);
  });

  it('should return true again after the type attribute is removed', () => {
    const input = createInput('checkbox');

    expect(isSelectableInput(input)).toBe(false);

    input.removeAttribute('type');

    expect(isSelectableInput(input)).toBe(true);
  });

  it('should return true for a disabled selectable input', () => {
    const input = createInput('text');

    input.disabled = true;

    expect(isSelectableInput(input)).toBe(true);
  });

  it('should return true for a readonly selectable input', () => {
    const input = createInput('text');

    input.readOnly = true;

    expect(isSelectableInput(input)).toBe(true);
  });

  it('should return false for a disabled non-selectable input', () => {
    const input = createInput('checkbox');

    input.disabled = true;

    expect(isSelectableInput(input)).toBe(false);
  });

  it('should return true for a selectable input with a value', () => {
    const input = createInput('text');

    input.value = 'hello';

    expect(isSelectableInput(input)).toBe(true);
  });

  it('should return true for a selectable input attached to the document', () => {
    const input = createInput('text');

    document.body.appendChild(input);

    expect(isSelectableInput(input)).toBe(true);
  });

  it('should return true for a detached selectable input', () => {
    const input = createInput('text');

    expect(input.isConnected).toBe(false);
    expect(isSelectableInput(input)).toBe(true);
  });

  it('should return true for an input retrieved with querySelector', () => {
    document.body.innerHTML = '<input id="username-input" type="text" />';

    const element = document.querySelector('#username-input');

    expect(element).not.toBeNull();
    expect(isSelectableInput(element as Element)).toBe(true);
  });

  it('should return true for an input parsed from an HTML string', () => {
    const template = document.createElement('template');

    template.innerHTML = '<input type="email" />';

    expect(isSelectableInput(template.content.firstElementChild as Element)).toBe(true);
  });

  it('should return false for a non-selectable input parsed from an HTML string', () => {
    const template = document.createElement('template');

    template.innerHTML = '<input type="checkbox" />';

    expect(isSelectableInput(template.content.firstElementChild as Element)).toBe(false);
  });

  it('should return true for a selectable input inside a shadow root', () => {
    const host = document.createElement('div');
    const shadowRoot = host.attachShadow({ mode: 'open' });
    const input = createInput('text');

    shadowRoot.appendChild(input);
    document.body.appendChild(host);

    expect(isSelectableInput(input)).toBe(true);
  });

  it('should return true for a cloned selectable input', () => {
    const clone = createInput('password').cloneNode(true) as Element;

    expect(isSelectableInput(clone)).toBe(true);
  });

  it('should return false for a cloned non-selectable input', () => {
    const clone = createInput('checkbox').cloneNode(true) as Element;

    expect(isSelectableInput(clone)).toBe(false);
  });

  it('should return true for an input created in the XHTML namespace', () => {
    expect(isSelectableInput(document.createElementNS('http://www.w3.org/1999/xhtml', 'input'))).toBe(true);
  });

  it('should return true even when the select method is shadowed by a non-function own property', () => {
    const input = createInput('text');

    Object.defineProperty(input, 'select', { value: undefined });

    expect(isSelectableInput(input)).toBe(true);
  });

  it('should return false for a non-selectable input even when it has a select method', () => {
    const input = createInput('checkbox');

    expect('select' in input).toBe(true);
    expect(isSelectableInput(input)).toBe(false);
  });

  it('should not invoke the select method', () => {
    const input = createInput('text');
    const select = vi.spyOn(input, 'select');

    isSelectableInput(input);

    expect(select).not.toHaveBeenCalled();
  });

  it.each(['div', 'span', 'button', 'a', 'p', 'select', 'label', 'form', 'img', 'option'])(
    'should return false for a "%s" element',
    (tagName) => {
      expect(isSelectableInput(document.createElement(tagName))).toBe(false);
    }
  );

  it('should return false for a textarea even though it supports text selection', () => {
    const textarea = document.createElement('textarea');

    expect('select' in textarea).toBe(true);
    expect(isSelectableInput(textarea)).toBe(false);
  });

  it('should return false for a div with an own selectable type property', () => {
    const div = document.createElement('div');

    Object.defineProperty(div, 'type', { value: 'text' });

    expect(isSelectableInput(div)).toBe(false);
  });

  it('should not read the type property when the tag name is not "INPUT"', () => {
    const div = document.createElement('div');
    const getter = vi.fn().mockReturnValue('text');

    Object.defineProperty(div, 'type', { get: getter });

    isSelectableInput(div);

    expect(getter).not.toHaveBeenCalled();
  });

  it('should return false for a custom element whose name resembles an input', () => {
    expect(isSelectableInput(document.createElement('my-input'))).toBe(false);
  });

  it('should return false for a contenteditable element', () => {
    const div = document.createElement('div');

    div.setAttribute('contenteditable', 'true');

    expect(isSelectableInput(div)).toBe(false);
  });

  it('should return false for an element with role="textbox"', () => {
    const div = document.createElement('div');

    div.setAttribute('role', 'textbox');

    expect(isSelectableInput(div)).toBe(false);
  });

  it('should return false for an SVG element with an input tag name', () => {
    expect(isSelectableInput(document.createElementNS('http://www.w3.org/2000/svg', 'input'))).toBe(false);
  });

  it('should return false for an SVG element with an uppercase INPUT tag name', () => {
    const svgElement = document.createElementNS('http://www.w3.org/2000/svg', 'INPUT');

    expect(svgElement.tagName).toBe('INPUT');
    expect(isSelectableInput(svgElement)).toBe(false);
  });

  it('should return false for an SVG element with an uppercase INPUT tag name and an own selectable type', () => {
    const svgElement = document.createElementNS('http://www.w3.org/2000/svg', 'INPUT');

    Object.defineProperty(svgElement, 'type', { value: 'text' });

    expect(isSelectableInput(svgElement)).toBe(false);
  });

  it('should return false for an XML element with an uppercase INPUT tag name', () => {
    const xmlElement = document.createElementNS('http://example.com/custom', 'INPUT');

    expect(xmlElement.tagName).toBe('INPUT');
    expect(isSelectableInput(xmlElement)).toBe(false);
  });

  it('should return false for a MathML element with an uppercase INPUT tag name', () => {
    expect(isSelectableInput(document.createElementNS('http://www.w3.org/1998/Math/MathML', 'INPUT'))).toBe(false);
  });

  it('should return true for a selectable input created in an iframe document', () => {
    const iframe = createIframe();
    const iframeDocument = iframe.contentDocument as Document;
    const input = iframeDocument.createElement('input');

    iframeDocument.body.appendChild(input);

    expect(isSelectableInput(input)).toBe(true);
  });

  it('should return true for an iframe input that is not an instance of the current realm HTMLElement', () => {
    const iframe = createIframe();
    const input = (iframe.contentDocument as Document).createElement('input');

    expect(input instanceof HTMLElement).toBe(false);
    expect(isSelectableInput(input)).toBe(true);
  });

  it.each(['text', 'search', 'url', 'tel', 'password', 'email', 'number'])(
    'should return true for an iframe input with type "%s"',
    (type) => {
      const iframe = createIframe();
      const input = (iframe.contentDocument as Document).createElement('input');

      input.setAttribute('type', type);

      expect(isSelectableInput(input)).toBe(true);
    }
  );

  it.each(['date', 'color', 'checkbox', 'radio', 'file', 'hidden', 'submit'])(
    'should return false for an iframe input with type "%s"',
    (type) => {
      const iframe = createIframe();
      const input = (iframe.contentDocument as Document).createElement('input');

      input.setAttribute('type', type);

      expect(isSelectableInput(input)).toBe(false);
    }
  );

  it('should return false for a non-input element created in an iframe document', () => {
    const iframe = createIframe();
    const div = (iframe.contentDocument as Document).createElement('div');

    expect(isSelectableInput(div)).toBe(false);
  });

  it('should return false for a textarea created in an iframe document', () => {
    const iframe = createIframe();
    const textarea = (iframe.contentDocument as Document).createElement('textarea');

    expect(isSelectableInput(textarea)).toBe(false);
  });

  it('should return false for an SVG element with an input tag name created in an iframe document', () => {
    const iframe = createIframe();
    const svgElement = (iframe.contentDocument as Document).createElementNS('http://www.w3.org/2000/svg', 'INPUT');

    expect(isSelectableInput(svgElement)).toBe(false);
  });

  it.each([
    ['null', null],
    ['undefined', undefined],
    ['a string', 'input'],
    ['a number', 42],
    ['an array', []],
    ['a plain object', {}],
    ['a plain object imitating an input', { tagName: 'INPUT', type: 'text' }],
  ])('should return false for %s', (_label, value) => {
    expect(isSelectableInput(value as unknown as Element)).toBe(false);
  });

  it('should return false for a text node', () => {
    expect(isSelectableInput(document.createTextNode('input') as unknown as Element)).toBe(false);
  });

  it('should return false for the document object', () => {
    expect(isSelectableInput(document as unknown as Element)).toBe(false);
  });

  it('should return false for the window object', () => {
    expect(isSelectableInput(window as unknown as Element)).toBe(false);
  });

  it('should return false when there is no window available', () => {
    const input = createInput('text');

    vi.stubGlobal('window', undefined);

    expect(isSelectableInput(input)).toBe(false);
  });

  it('should not mutate the element', () => {
    const input = createInput('text');

    input.id = 'test';
    input.className = 'primary';
    input.value = 'value';

    const htmlBefore = input.outerHTML;

    isSelectableInput(input);

    expect(input.outerHTML).toBe(htmlBefore);
    expect(input.value).toBe('value');
  });

  it('should not change the selection of the input', () => {
    const input = createInput('text');

    input.value = 'hello world';
    input.setSelectionRange(2, 5);

    isSelectableInput(input);

    expect(input.selectionStart).toBe(2);
    expect(input.selectionEnd).toBe(5);
  });

  it('should not change the focus state', () => {
    const input = createInput('text');
    const other = createInput('text');

    document.body.append(input, other);
    other.focus();

    isSelectableInput(input);

    expect(document.activeElement).toBe(other);
  });

  it('should return consistent results across repeated calls', () => {
    const input = createInput('text');
    const checkbox = createInput('checkbox');

    expect(isSelectableInput(input)).toBe(true);
    expect(isSelectableInput(input)).toBe(true);
    expect(isSelectableInput(checkbox)).toBe(false);
    expect(isSelectableInput(checkbox)).toBe(false);
  });

  it('should return a strict boolean', () => {
    expect(isSelectableInput(createInput('text'))).toBe(true);
    expect(isSelectableInput(createInput('checkbox'))).toBe(false);
    expect(isSelectableInput(document.createElement('div'))).toBe(false);
    expect(typeof isSelectableInput(null as unknown as Element)).toBe('boolean');
  });

  it('should accept an Element and act as a type guard for HTMLInputElement', () => {
    expectTypeOf(isSelectableInput).parameters.toEqualTypeOf<[Element]>();
    expectTypeOf(isSelectableInput).guards.toEqualTypeOf<HTMLInputElement>();
  });

  it('should narrow the element type to HTMLInputElement inside a conditional branch', () => {
    const element: Element = createInput('text');

    if (isSelectableInput(element)) {
      expectTypeOf(element).toEqualTypeOf<HTMLInputElement>();
      expect(element.type).toBe('text');
    } else {
      expect.unreachable('the element should have been recognized as a selectable input');
    }
  });
});
