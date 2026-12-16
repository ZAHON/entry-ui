import { afterEach, describe, expect, it, vi } from 'vitest';
import { contains } from '.';

describe('contains', () => {
  const createElement = <K extends keyof HTMLElementTagNameMap>(
    tagName: K,
    parent: Node | null = document.body,
    doc: Document = document
  ) => {
    const element = doc.createElement(tagName);

    parent?.appendChild(element);

    return element;
  };

  const createHost = (mode: ShadowRootMode = 'open', parent: Node | null = document.body, doc: Document = document) => {
    const host = createElement('div', parent, doc);
    const root = host.attachShadow({ mode });

    return { host, root };
  };

  const createNestedShadowChain = (depth: number) => {
    const hosts: HTMLElement[] = [];
    let current: Node = document.body;

    for (let i = 0; i < depth; i++) {
      const { host, root } = createHost('open', current);

      hosts.push(host);
      current = root;
    }

    const leaf = createElement('span', current);

    return { hosts, leaf };
  };

  const createIframeDocument = () => {
    const iframe = document.createElement('iframe');

    document.body.appendChild(iframe);

    return iframe.contentDocument as Document;
  };

  afterEach(() => {
    vi.restoreAllMocks();

    document.body.innerHTML = '';
  });

  it('should return true when the child is a direct descendant of the parent', () => {
    const parent = createElement('div');
    const child = createElement('span', parent);

    expect(contains({ parent, child })).toBe(true);
  });

  it('should return true when the child is a deeply nested descendant of the parent', () => {
    const parent = createElement('div');
    const level1 = createElement('div', parent);
    const level2 = createElement('div', level1);
    const child = createElement('span', level2);

    expect(contains({ parent, child })).toBe(true);
  });

  it('should return true when the parent and the child are the same element', () => {
    const element = createElement('div');

    expect(contains({ parent: element, child: element })).toBe(true);
  });

  it('should return true for `document.body` containing an element in the document', () => {
    const child = createElement('div');

    expect(contains({ parent: document.body, child })).toBe(true);
  });

  it('should return true for `document.documentElement` containing `document.body`', () => {
    expect(contains({ parent: document.documentElement, child: document.body })).toBe(true);
  });

  it('should return false when the child is a sibling of the parent', () => {
    const parent = createElement('div');
    const child = createElement('div');

    expect(contains({ parent, child })).toBe(false);
  });

  it('should return false when the child is an ancestor of the parent', () => {
    const child = createElement('div');
    const parent = createElement('div', child);

    expect(contains({ parent, child })).toBe(false);
  });

  it('should return false when the parent and the child belong to unrelated subtrees', () => {
    const firstTree = createElement('div');
    const secondTree = createElement('div');

    createElement('span', firstTree);

    const child = createElement('span', secondTree);

    expect(contains({ parent: firstTree, child })).toBe(false);
  });

  it('should return false when the child is a descendant of a sibling of the parent', () => {
    const parent = createElement('div');
    const sibling = createElement('div');
    const child = createElement('span', sibling);

    expect(contains({ parent, child })).toBe(false);
  });

  it('should return true when both elements are detached from the document but share a tree', () => {
    const parent = document.createElement('div');
    const child = document.createElement('span');

    parent.appendChild(child);

    expect(contains({ parent, child })).toBe(true);
  });

  it('should return false when the elements are detached from the document and belong to different trees', () => {
    const parent = document.createElement('div');
    const child = document.createElement('span');

    expect(contains({ parent, child })).toBe(false);
  });

  it('should return false when the parent is attached to the document and the child is detached', () => {
    const parent = createElement('div');
    const child = document.createElement('span');

    expect(contains({ parent, child })).toBe(false);
  });

  it('should reflect DOM changes between consecutive calls', () => {
    const parent = createElement('div');
    const child = createElement('span');

    expect(contains({ parent, child })).toBe(false);

    parent.appendChild(child);

    expect(contains({ parent, child })).toBe(true);

    child.remove();

    expect(contains({ parent, child })).toBe(false);
  });

  it('should return true when the parent is the shadow host and the child is inside its shadow root', () => {
    const { host, root } = createHost();
    const child = createElement('span', root);

    expect(contains({ parent: host, child })).toBe(true);
  });

  it('should return true when the parent is an ancestor of the shadow host and the child is inside its shadow root', () => {
    const parent = createElement('div');
    const { root } = createHost('open', parent);
    const child = createElement('span', root);

    expect(contains({ parent, child })).toBe(true);
  });

  it('should return true when the child is deeply nested inside the shadow root', () => {
    const parent = createElement('div');
    const { root } = createHost('open', parent);
    const level1 = createElement('div', root);
    const level2 = createElement('div', level1);
    const child = createElement('span', level2);

    expect(contains({ parent, child })).toBe(true);
  });

  it('should return true when the child is inside a closed shadow root', () => {
    const parent = createElement('div');
    const { root } = createHost('closed', parent);
    const child = createElement('span', root);

    expect(contains({ parent, child })).toBe(true);
  });

  it('should return true when the parent is `document.body` and the child is inside a shadow root', () => {
    const { root } = createHost();
    const child = createElement('span', root);

    expect(contains({ parent: document.body, child })).toBe(true);
  });

  it('should return true when the parent is `document.documentElement` and the child is inside a shadow root', () => {
    const { root } = createHost();
    const child = createElement('span', root);

    expect(contains({ parent: document.documentElement, child })).toBe(true);
  });

  it('should return true when the parent and the child are the same element inside a shadow root', () => {
    const { root } = createHost();
    const child = createElement('span', root);

    expect(contains({ parent: child, child })).toBe(true);
  });

  it('should return true when the parent and the child are inside the same shadow root', () => {
    const { root } = createHost();
    const parent = createElement('div', root);
    const child = createElement('span', parent);

    expect(contains({ parent, child })).toBe(true);
  });

  it('should return true when the shadow host and its shadow content are detached from the document', () => {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    const child = createElement('span', root);

    expect(contains({ parent: host, child })).toBe(true);
  });

  it('should return true when the parent contains a shadow host nested in light DOM wrappers', () => {
    const parent = createElement('div');
    const wrapper = createElement('section', parent);
    const { root } = createHost('open', wrapper);
    const child = createElement('span', root);

    expect(contains({ parent, child })).toBe(true);
  });

  it('should return false when the child is inside a shadow root of an unrelated host', () => {
    const parent = createElement('div');
    const { root } = createHost();
    const child = createElement('span', root);

    expect(contains({ parent, child })).toBe(false);
  });

  it('should return false when the parent is inside one shadow root and the child is inside a sibling shadow root', () => {
    const { root: firstRoot } = createHost();
    const { root: secondRoot } = createHost();
    const parent = createElement('div', firstRoot);
    const child = createElement('span', secondRoot);

    expect(contains({ parent, child })).toBe(false);
  });

  it('should return false when the parent is a sibling of the shadow host', () => {
    const parent = createElement('div');
    const { root } = createHost();
    const child = createElement('span', root);

    expect(contains({ parent, child })).toBe(false);
  });

  it('should return false when the parent is inside the shadow root and the child is the shadow host', () => {
    const { host, root } = createHost();
    const parent = createElement('div', root);

    expect(contains({ parent, child: host })).toBe(false);
  });

  it('should return false when the parent is inside the shadow root and the child is a light DOM element outside of it', () => {
    const { root } = createHost();
    const parent = createElement('div', root);
    const child = createElement('span');

    expect(contains({ parent, child })).toBe(false);
  });

  it('should return false when the child is a descendant of the shadow host in the light DOM and the parent is in the shadow root', () => {
    const { host, root } = createHost();
    const parent = createElement('div', root);
    const child = createElement('span', host);

    expect(contains({ parent, child })).toBe(false);
  });

  it('should return true when the parent is the shadow host and the child is a slotted light DOM element', () => {
    const { host, root } = createHost();

    createElement('slot', root);

    const child = createElement('span', host);

    expect(contains({ parent: host, child })).toBe(true);
  });

  it('should return false when the parent is a `<slot>` in the shadow root and the child is a slotted light DOM element', () => {
    const { host, root } = createHost();
    const slot = createElement('slot', root);
    const child = createElement('span', host);

    expect(contains({ parent: slot, child })).toBe(false);
  });

  it('should return false when the child is in a shadow root and the parent is a descendant of the child', () => {
    const { root } = createHost();
    const child = createElement('div', root);
    const parent = createElement('span', child);

    expect(contains({ parent, child })).toBe(false);
  });

  it('should return true when the child is inside a shadow root nested in another shadow root', () => {
    const parent = createElement('div');
    const { root: outerRoot } = createHost('open', parent);
    const { root: innerRoot } = createHost('open', outerRoot);
    const child = createElement('span', innerRoot);

    expect(contains({ parent, child })).toBe(true);
  });

  it('should return true when the parent is the outer shadow host and the child is inside the nested shadow root', () => {
    const { host: outerHost, root: outerRoot } = createHost();
    const { root: innerRoot } = createHost('open', outerRoot);
    const child = createElement('span', innerRoot);

    expect(contains({ parent: outerHost, child })).toBe(true);
  });

  it('should return true when the parent is the inner shadow host and the child is inside its shadow root', () => {
    const { root: outerRoot } = createHost();
    const { host: innerHost, root: innerRoot } = createHost('open', outerRoot);
    const child = createElement('span', innerRoot);

    expect(contains({ parent: innerHost, child })).toBe(true);
  });

  it('should return true when the parent is an element inside the outer shadow root that wraps the inner shadow host', () => {
    const { root: outerRoot } = createHost();
    const parent = createElement('div', outerRoot);
    const { root: innerRoot } = createHost('open', parent);
    const child = createElement('span', innerRoot);

    expect(contains({ parent, child })).toBe(true);
  });

  it('should return false when the parent is inside the inner shadow root and the child is inside the outer shadow root', () => {
    const { root: outerRoot } = createHost();
    const child = createElement('span', outerRoot);
    const { root: innerRoot } = createHost('open', outerRoot);
    const parent = createElement('div', innerRoot);

    expect(contains({ parent, child })).toBe(false);
  });

  it('should return true for a mix of open and closed nested shadow roots', () => {
    const parent = createElement('div');
    const { root: closedRoot } = createHost('closed', parent);
    const { root: openRoot } = createHost('open', closedRoot);
    const child = createElement('span', openRoot);

    expect(contains({ parent, child })).toBe(true);
  });

  it('should return true for the outermost host of a deeply nested chain of shadow roots', () => {
    const { hosts, leaf } = createNestedShadowChain(25);

    expect(contains({ parent: hosts[0] as HTMLElement, child: leaf })).toBe(true);
  });

  it('should return true for every host of a deeply nested chain of shadow roots', () => {
    const { hosts, leaf } = createNestedShadowChain(10);

    for (const host of hosts) {
      expect(contains({ parent: host, child: leaf })).toBe(true);
    }
  });

  it('should return false for an unrelated element when the child is inside a deeply nested chain of shadow roots', () => {
    const unrelated = createElement('div');
    const { leaf } = createNestedShadowChain(10);

    expect(contains({ parent: unrelated, child: leaf })).toBe(false);
  });

  it('should call the native `contains` method of the parent with the child', () => {
    const parent = createElement('div');
    const child = createElement('span', parent);
    const spy = vi.spyOn(parent, 'contains');

    contains({ parent, child });

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(child);
  });

  it('should not resolve the root node of the child when native containment succeeds', () => {
    const parent = createElement('div');
    const child = createElement('span', parent);
    const spy = vi.spyOn(child, 'getRootNode');

    expect(contains({ parent, child })).toBe(true);
    expect(spy).not.toHaveBeenCalled();
  });

  it('should resolve the root node of the child when native containment fails', () => {
    const parent = createElement('div');
    const { root } = createHost();
    const child = createElement('span', root);
    const spy = vi.spyOn(child, 'getRootNode');

    contains({ parent, child });

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('should return false without traversing when native containment fails and `getRootNode` is unavailable', () => {
    const parent = createElement('div');
    const { root } = createHost('open', parent);
    const child = createElement('span', root);

    Object.defineProperty(child, 'getRootNode', { configurable: true, value: undefined });

    expect(contains({ parent, child })).toBe(false);
  });

  it('should return false without traversing when the child is not in a shadow root and native containment fails', () => {
    const parent = createElement('div');
    const child = createElement('span');

    expect(child.getRootNode()).toBe(document);
    expect(contains({ parent, child })).toBe(false);
  });

  it('should return false when the root of the child is a detached element tree rather than a shadow root', () => {
    const detachedRoot = document.createElement('div');
    const child = createElement('span', detachedRoot);
    const parent = createElement('div');

    expect(contains({ parent, child })).toBe(false);
  });

  it('should return true for a child inside a shadow root created in an iframe and a parent from the same iframe', () => {
    const iframeDocument = createIframeDocument();
    const parent = createElement('div', iframeDocument.body, iframeDocument);
    const { root } = createHost('open', parent, iframeDocument);
    const child = createElement('span', root, iframeDocument);

    // Precondition: the shadow root is not an instance of the current global `ShadowRoot` (cross-realm).
    expect(child.getRootNode() instanceof ShadowRoot).toBe(false);
    expect(contains({ parent, child })).toBe(true);
  });

  it('should return true when the parent is the shadow host from an iframe document', () => {
    const iframeDocument = createIframeDocument();
    const { host, root } = createHost('open', iframeDocument.body, iframeDocument);
    const child = createElement('span', root, iframeDocument);

    expect(contains({ parent: host, child })).toBe(true);
  });

  it('should return true for a nested shadow root inside an iframe document', () => {
    const iframeDocument = createIframeDocument();
    const parent = createElement('div', iframeDocument.body, iframeDocument);
    const { root: outerRoot } = createHost('open', parent, iframeDocument);
    const { root: innerRoot } = createHost('closed', outerRoot, iframeDocument);
    const child = createElement('span', innerRoot, iframeDocument);

    expect(contains({ parent, child })).toBe(true);
  });

  it('should return true when the parent is `body` of the iframe document and the child is in a shadow root inside it', () => {
    const iframeDocument = createIframeDocument();
    const { root } = createHost('open', iframeDocument.body, iframeDocument);
    const child = createElement('span', root, iframeDocument);

    expect(contains({ parent: iframeDocument.body, child })).toBe(true);
  });

  it('should return false when the parent belongs to the main document and the child is in a shadow root inside an iframe document', () => {
    const iframeDocument = createIframeDocument();
    const { root } = createHost('open', iframeDocument.body, iframeDocument);
    const child = createElement('span', root, iframeDocument);

    expect(contains({ parent: document.body, child })).toBe(false);
  });

  it('should return false when the parent belongs to an iframe document and the child is in a shadow root of the main document', () => {
    const iframeDocument = createIframeDocument();
    const parent = createElement('div', iframeDocument.body, iframeDocument);
    const { root } = createHost();
    const child = createElement('span', root);

    expect(contains({ parent, child })).toBe(false);
  });

  it('should return true for a child inside a shadow root of the main document when an iframe is also present', () => {
    createIframeDocument();

    const parent = createElement('div');
    const { root } = createHost('open', parent);
    const child = createElement('span', root);

    expect(contains({ parent, child })).toBe(true);
  });

  it('should return a boolean for every kind of input', () => {
    const parent = createElement('div');
    const lightChild = createElement('span', parent);
    const { root } = createHost('open', parent);
    const shadowChild = createElement('span', root);
    const unrelated = createElement('span');

    expect(typeof contains({ parent, child: lightChild })).toBe('boolean');
    expect(typeof contains({ parent, child: shadowChild })).toBe('boolean');
    expect(typeof contains({ parent, child: unrelated })).toBe('boolean');
  });

  it('should not mutate the DOM', () => {
    const parent = createElement('div');
    const { host, root } = createHost('open', parent);
    const child = createElement('span', root);

    root.innerHTML = '<span id="inside"></span>';

    const parentHtmlBefore = parent.innerHTML;
    const rootHtmlBefore = root.innerHTML;

    contains({ parent, child: host });
    contains({ parent, child });

    expect(parent.innerHTML).toBe(parentHtmlBefore);
    expect(root.innerHTML).toBe(rootHtmlBefore);
  });

  it('should return consistent results across repeated calls', () => {
    const parent = createElement('div');
    const { root } = createHost('open', parent);
    const child = createElement('span', root);
    const unrelated = createElement('span');

    expect(contains({ parent, child })).toBe(true);
    expect(contains({ parent, child })).toBe(true);
    expect(contains({ parent, child: unrelated })).toBe(false);
    expect(contains({ parent, child: unrelated })).toBe(false);
  });

  it('should reflect shadow DOM changes between consecutive calls', () => {
    const parent = createElement('div');
    const { root } = createHost('open', parent);
    const child = document.createElement('span');

    expect(contains({ parent, child })).toBe(false);

    root.appendChild(child);

    expect(contains({ parent, child })).toBe(true);

    child.remove();

    expect(contains({ parent, child })).toBe(false);
  });
});
