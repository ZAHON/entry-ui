import { afterEach, describe, expect, it, vi } from 'vitest';
import { isShadowRoot } from '.';

describe('isShadowRoot', () => {
  const createShadowRoot = (mode: ShadowRootMode = 'open', doc: Document = document) => {
    const host = doc.createElement('div');

    doc.body.appendChild(host);

    return host.attachShadow({ mode });
  };

  const createIframeDocument = () => {
    const iframe = document.createElement('iframe');

    document.body.appendChild(iframe);

    return iframe.contentDocument as Document;
  };

  const nonShadowRootValues = [
    { label: 'null', value: null },
    { label: 'undefined', value: undefined },
    { label: 'zero', value: 0 },
    { label: 'a positive number', value: 42 },
    { label: 'NaN', value: Number.NaN },
    { label: 'an empty string', value: '' },
    { label: 'the string "ShadowRoot"', value: 'ShadowRoot' },
    { label: 'true', value: true },
    { label: 'false', value: false },
    { label: 'a symbol', value: Symbol('shadow-root') },
    { label: 'a bigint', value: BigInt(1) },
    { label: 'an empty object', value: {} },
    { label: 'an object without a prototype', value: Object.create(null) as unknown },
    { label: 'an empty array', value: [] },
    { label: 'a function', value: () => undefined },
    { label: 'a Date instance', value: new Date() },
    { label: 'an object spoofing `Symbol.toStringTag`', value: { [Symbol.toStringTag]: 'ShadowRoot' } },
    { label: 'a duck-typed object resembling a shadow root', value: { mode: 'open', host: {}, nodeType: 11 } },
    { label: 'an object with a `null` owner document', value: { ownerDocument: null } },
    { label: 'an object with an owner document without a view', value: { ownerDocument: { defaultView: null } } },
  ];

  afterEach(() => {
    vi.unstubAllGlobals();

    document.body.innerHTML = '';
  });

  it('should return true for an open shadow root', () => {
    expect(isShadowRoot(createShadowRoot('open'))).toBe(true);
  });

  it('should return true for a closed shadow root', () => {
    expect(isShadowRoot(createShadowRoot('closed'))).toBe(true);
  });

  it('should return true for the `shadowRoot` property of a host with an open shadow root', () => {
    const host = document.createElement('div');

    host.attachShadow({ mode: 'open' });

    expect(isShadowRoot(host.shadowRoot)).toBe(true);
  });

  it('should return true for a shadow root attached to a host that is detached from the document', () => {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });

    expect(isShadowRoot(root)).toBe(true);
  });

  it('should return true for a shadow root attached to a built-in element other than a div', () => {
    const host = document.createElement('section');
    const root = host.attachShadow({ mode: 'open' });

    expect(isShadowRoot(root)).toBe(true);
  });

  it('should return true for a shadow root nested inside another shadow root', () => {
    const outerRoot = createShadowRoot();
    const innerHost = document.createElement('div');

    outerRoot.appendChild(innerHost);

    expect(isShadowRoot(innerHost.attachShadow({ mode: 'open' }))).toBe(true);
  });

  it('should return true for a shadow root that has content', () => {
    const root = createShadowRoot();

    root.innerHTML = '<button id="a"></button><slot></slot>';

    expect(isShadowRoot(root)).toBe(true);
  });

  it('should return true for each of several shadow roots in the same document', () => {
    const roots = [createShadowRoot(), createShadowRoot('closed'), createShadowRoot()];

    expect(roots.every((root) => isShadowRoot(root))).toBe(true);
  });

  it.each(nonShadowRootValues)('should return false for $label', ({ value }) => {
    expect(isShadowRoot(value)).toBe(false);
  });

  it('should return false for a regular element', () => {
    expect(isShadowRoot(document.createElement('div'))).toBe(false);
  });

  it('should return false for the host element of a shadow root', () => {
    const host = document.createElement('div');

    host.attachShadow({ mode: 'open' });

    expect(isShadowRoot(host)).toBe(false);
  });

  it('should return false for the `shadowRoot` property of a host with a closed shadow root', () => {
    const host = document.createElement('div');

    host.attachShadow({ mode: 'closed' });

    expect(isShadowRoot(host.shadowRoot)).toBe(false);
  });

  it('should return false for a host without a shadow root', () => {
    expect(isShadowRoot(document.createElement('div').shadowRoot)).toBe(false);
  });

  it('should return false for a plain document fragment', () => {
    expect(isShadowRoot(document.createDocumentFragment())).toBe(false);
  });

  it('should return false for a document', () => {
    expect(isShadowRoot(document)).toBe(false);
  });

  it('should return false for a text node', () => {
    expect(isShadowRoot(document.createTextNode('text'))).toBe(false);
  });

  it('should return false for a comment node', () => {
    expect(isShadowRoot(document.createComment('comment'))).toBe(false);
  });

  it('should return false for the window object', () => {
    expect(isShadowRoot(window)).toBe(false);
  });

  it('should return false for the `ShadowRoot` constructor itself', () => {
    expect(isShadowRoot(ShadowRoot)).toBe(false);
  });

  it('should return false for a shadow root child element', () => {
    const root = createShadowRoot();
    const child = document.createElement('span');

    root.appendChild(child);

    expect(isShadowRoot(child)).toBe(false);
  });

  it('should create a shadow root in an iframe that is not an instance of the current global `ShadowRoot`', () => {
    const iframeDocument = createIframeDocument();
    const root = createShadowRoot('open', iframeDocument);

    // Precondition for the cross-realm tests below: the shadow root belongs to a different realm.
    expect(root instanceof ShadowRoot).toBe(false);
  });

  it('should return true for an open shadow root created in an iframe', () => {
    const iframeDocument = createIframeDocument();

    expect(isShadowRoot(createShadowRoot('open', iframeDocument))).toBe(true);
  });

  it('should return true for a closed shadow root created in an iframe', () => {
    const iframeDocument = createIframeDocument();

    expect(isShadowRoot(createShadowRoot('closed', iframeDocument))).toBe(true);
  });

  it('should return true for a shadow root of the main document when an iframe is also present', () => {
    createIframeDocument();

    expect(isShadowRoot(createShadowRoot())).toBe(true);
  });

  it('should return false for a regular element from an iframe', () => {
    const iframeDocument = createIframeDocument();

    expect(isShadowRoot(iframeDocument.createElement('div'))).toBe(false);
  });

  it('should return false for a document fragment from an iframe', () => {
    const iframeDocument = createIframeDocument();

    expect(isShadowRoot(iframeDocument.createDocumentFragment())).toBe(false);
  });

  it('should return false for the document of an iframe', () => {
    expect(isShadowRoot(createIframeDocument())).toBe(false);
  });

  it('should return false for a non-node object whose `ownerDocument` points to an iframe document', () => {
    const iframeDocument = createIframeDocument();

    expect(isShadowRoot({ ownerDocument: iframeDocument })).toBe(false);
  });

  it('should not throw for a non-node object whose `ownerDocument` points to an iframe document', () => {
    const iframeDocument = createIframeDocument();

    expect(() => isShadowRoot({ ownerDocument: iframeDocument })).not.toThrow();
  });

  it('should return false for a real shadow root when the `window` global is not available', () => {
    const root = createShadowRoot();

    vi.stubGlobal('window', undefined);

    expect(isShadowRoot(root)).toBe(false);
  });

  it('should return false for a real shadow root when the `ShadowRoot` global is not available', () => {
    const root = createShadowRoot();

    vi.stubGlobal('ShadowRoot', undefined);

    expect(isShadowRoot(root)).toBe(false);
  });

  it('should return false when neither the `window` nor the `ShadowRoot` global is available', () => {
    const root = createShadowRoot();

    vi.stubGlobal('window', undefined);
    vi.stubGlobal('ShadowRoot', undefined);

    expect(isShadowRoot(root)).toBe(false);
  });

  it('should not throw for arbitrary values when the `window` global is not available', () => {
    vi.stubGlobal('window', undefined);

    expect(() => isShadowRoot(null)).not.toThrow();
    expect(() => isShadowRoot({})).not.toThrow();
    expect(() => isShadowRoot('value')).not.toThrow();
  });

  it('should not throw for arbitrary values when the `ShadowRoot` global is not available', () => {
    vi.stubGlobal('ShadowRoot', undefined);

    expect(() => isShadowRoot(null)).not.toThrow();
    expect(() => isShadowRoot({})).not.toThrow();
    expect(() => isShadowRoot('value')).not.toThrow();
  });

  it('should detect shadow roots again once the globals are restored', () => {
    const root = createShadowRoot();

    vi.stubGlobal('window', undefined);

    expect(isShadowRoot(root)).toBe(false);

    vi.unstubAllGlobals();

    expect(isShadowRoot(root)).toBe(true);
  });

  it('should narrow an `unknown` value to `ShadowRoot` so that its properties can be accessed', () => {
    const value: unknown = createShadowRoot('open');

    if (isShadowRoot(value)) {
      expect(value.mode).toBe('open');
      expect(value.host).toBeInstanceOf(HTMLElement);
    } else {
      expect.unreachable('Expected the value to be recognized as a ShadowRoot');
    }
  });

  it('should return a boolean for every kind of input', () => {
    const root = createShadowRoot();

    expect(typeof isShadowRoot(root)).toBe('boolean');
    expect(typeof isShadowRoot(null)).toBe('boolean');
    expect(typeof isShadowRoot({})).toBe('boolean');
  });

  it('should not mutate the shadow root it receives', () => {
    const root = createShadowRoot();

    root.innerHTML = '<button id="a"></button>';

    const htmlBefore = root.innerHTML;

    isShadowRoot(root);

    expect(root.innerHTML).toBe(htmlBefore);
    expect(root.mode).toBe('open');
  });

  it('should return consistent results across repeated calls', () => {
    const root = createShadowRoot();
    const element = document.createElement('div');

    expect(isShadowRoot(root)).toBe(true);
    expect(isShadowRoot(root)).toBe(true);
    expect(isShadowRoot(element)).toBe(false);
    expect(isShadowRoot(element)).toBe(false);
  });
});
