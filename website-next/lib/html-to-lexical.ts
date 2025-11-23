
// Lexical Text Format Constants
const IS_BOLD = 1;
const IS_ITALIC = 2;
const IS_STRIKETHROUGH = 4;
const IS_UNDERLINE = 8;
const IS_CODE = 16;
const IS_SUBSCRIPT = 32;
const IS_SUPERSCRIPT = 64;

interface Node {
  type: string;
  tagName?: string;
  attributes?: Record<string, string>;
  children: Node[];
  content?: string;
  parent?: Node;
}

export function convertHtmlToLexical(html: string): any {
  if (!html) return getDefaultRoot();

  // 1. Parse HTML string into a simple Tree
  const rootNode: Node = { type: 'root', children: [] };
  const stack: Node[] = [rootNode];
  
  // Regex to match tags and text
  // Captures: 1: closing slash, 2: tag name, 3: attributes
  const tagRegex = /<(\/?)([a-z0-9]+)([^>]*)>|([^<]+)/gi;
  
  let match;
  while ((match = tagRegex.exec(html)) !== null) {
    const [fullMatch, closingSlash, tagName, attributesStr, textContent] = match;

    if (textContent) {
      // Text node
      const currentParent = stack[stack.length - 1];
      // Decode HTML entities if needed (basic ones)
      const decodedText = decodeHtmlEntities(textContent);
      if (decodedText.trim() || (currentParent.tagName && isInlineTag(currentParent.tagName))) {
         currentParent.children.push({ type: 'text', content: decodedText, children: [] });
      }
    } else if (tagName) {
      const tag = tagName.toLowerCase();
      const isClosing = closingSlash === '/';
      const isSelfClosing = fullMatch.endsWith('/>') || ['br', 'img', 'hr'].includes(tag);

      if (isClosing) {
        // Close tag
        // Find the matching open tag in stack (going backwards)
        let i = stack.length - 1;
        while (i > 0 && stack[i].tagName !== tag) {
          i--;
        }
        if (i > 0) {
          // Found match, pop everything up to it
          stack.splice(i, stack.length - i);
        }
      } else {
        // Open tag
        const attributes = parseAttributes(attributesStr);
        const newNode: Node = { type: 'element', tagName: tag, attributes, children: [] };
        const currentParent = stack[stack.length - 1];
        currentParent.children.push(newNode);

        if (!isSelfClosing) {
          stack.push(newNode);
        }
      }
    }
  }

  // 2. Convert Tree to Lexical
  const lexicalChildren = rootNode.children.map(node => convertNodeToLexical(node)).filter(Boolean).flat();

  // 3. Ensure top-level nodes are blocks
  const finalChildren: any[] = [];
  let currentInlineBuffer: any[] = [];

  lexicalChildren.forEach((child: any) => {
    if (isBlockLexicalNode(child)) {
      if (currentInlineBuffer.length > 0) {
        finalChildren.push(createParagraph(currentInlineBuffer));
        currentInlineBuffer = [];
      }
      finalChildren.push(child);
    } else {
      currentInlineBuffer.push(child);
    }
  });

  if (currentInlineBuffer.length > 0) {
    finalChildren.push(createParagraph(currentInlineBuffer));
  }

  if (finalChildren.length === 0) {
    finalChildren.push(createParagraph([]));
  }

  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      children: finalChildren,
      direction: 'ltr'
    }
  };
}

function getDefaultRoot() {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      children: [createParagraph([])],
      direction: 'ltr'
    }
  };
}

function isBlockLexicalNode(node: any) {
  return ['paragraph', 'heading', 'list', 'quote'].includes(node.type);
}

function isInlineTag(tag: string) {
    return ['strong', 'b', 'em', 'i', 'u', 'span', 'a', 'code', 'sub', 'sup'].includes(tag);
}

function convertNodeToLexical(node: Node, format: number = 0): any {
  if (node.type === 'text') {
    return createText(node.content || '', format);
  }

  const tag = node.tagName || '';

  // Handle Block Elements
  if (['p', 'div', 'section', 'article'].includes(tag)) {
    const children = processChildren(node, format);
    // If children contains blocks, return blocks (flattened)
    if (children.some((c: any) => isBlockLexicalNode(c))) {
        return children;
    }
    return createParagraph(children);
  }

  if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tag)) {
    const children = processChildren(node, format);
    return createHeading(tag, children);
  }

  if (tag === 'ul' || tag === 'ol') {
    const children = processChildren(node, format);
    const listItems = children.filter((c: any) => c.type === 'listitem');
    return createList(tag, listItems);
  }

  if (tag === 'li') {
    const children = processChildren(node, format);
    return createListItem(children);
  }

  if (tag === 'br') {
     return { type: 'linebreak', version: 1 };
  }

  // Handle Inline Formatting
  let newFormat = format;
  if (['strong', 'b'].includes(tag)) newFormat |= IS_BOLD;
  if (['em', 'i'].includes(tag)) newFormat |= IS_ITALIC;
  if (['u'].includes(tag)) newFormat |= IS_UNDERLINE;
  if (['s', 'strike', 'del'].includes(tag)) newFormat |= IS_STRIKETHROUGH;
  if (['code'].includes(tag)) newFormat |= IS_CODE;
  if (['sub'].includes(tag)) newFormat |= IS_SUBSCRIPT;
  if (['sup'].includes(tag)) newFormat |= IS_SUPERSCRIPT;

  if (isInlineTag(tag)) {
      if (tag === 'a') {
          const children = processChildren(node, newFormat);
          const href = node.attributes?.href || '';
          return createLink(href, children);
      }
      return processChildren(node, newFormat);
  }

  // Fallback
  return processChildren(node, format);
}

function processChildren(node: Node, format: number): any[] {
  return node.children
    .map(child => convertNodeToLexical(child, format))
    .filter(Boolean)
    .flat();
}

function parseAttributes(attrStr: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const regex = /([a-zA-Z0-9-]+)="([^"]*)"/g;
  let match;
  while ((match = regex.exec(attrStr)) !== null) {
    attrs[match[1]] = match[2];
  }
  return attrs;
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

// --- Node Creators ---

function createText(text: string, format: number) {
  return {
    type: 'text',
    text: text,
    format: format,
    detail: 0,
    mode: 'normal',
    style: '',
    version: 1
  };
}

function createParagraph(children: any[]) {
  return {
    type: 'paragraph',
    format: '',
    indent: 0,
    version: 1,
    children: children,
    direction: 'ltr'
  };
}

function createHeading(tag: string, children: any[]) {
  return {
    type: 'heading',
    tag: tag,
    format: '',
    indent: 0,
    version: 1,
    children: children,
    direction: 'ltr'
  };
}

function createList(tag: string, children: any[]) {
  return {
    type: 'list',
    listType: tag === 'ol' ? 'number' : 'bullet',
    start: 1,
    tag: tag,
    format: '',
    indent: 0,
    version: 1,
    children: children,
    direction: 'ltr'
  };
}

function createListItem(children: any[]) {
  return {
    type: 'listitem',
    value: 1,
    format: '',
    indent: 0,
    version: 1,
    children: children,
    direction: 'ltr'
  };
}

function createLink(url: string, children: any[]) {
  return {
    type: 'link',
    fields: {
      url: url,
      newTab: false,
      linkType: 'custom'
    },
    format: '',
    indent: 0,
    version: 1,
    children: children,
    direction: 'ltr'
  };
}
