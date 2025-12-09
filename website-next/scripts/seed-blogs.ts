import 'dotenv/config';
import path from 'path';

import { getPayloadClient } from '../lib/payload';
import { BLOG_CATEGORIES, BLOG_POSTS } from '../data/blog';

// Helper to create a text node, potentially with formatting
const createTextNode = (text: string, format = 0) => ({
  detail: 0,
  format: format,
  mode: 'normal',
  style: '',
  text: text,
  type: 'text',
  version: 1,
});

// Helper to parse inline HTML (bold, italic)
const parseInline = (html: string) => {
  const children = [];
  // Simple parser for <strong> and <em>
  const parts = html.split(/(<\/?(?:strong|b|em|i)>)/g);
  
  let currentFormat = 0; // 0: none, 1: bold, 2: italic, 3: bold+italic
  
  for (const part of parts) {
    if (part === '<strong>' || part === '<b>') {
      currentFormat |= 1; // Add bold
    } else if (part === '</strong>' || part === '</b>') {
      currentFormat &= ~1; // Remove bold
    } else if (part === '<em>' || part === '<i>') {
      currentFormat |= 2; // Add italic
    } else if (part === '</em>' || part === '</i>') {
      currentFormat &= ~2; // Remove italic
    } else if (part !== '' && !part.startsWith('<')) {
      // Decode HTML entities if needed (basic ones)
      const text = part.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/<br\s*\/?>/g, '\n');
      if (text) {
        children.push(createTextNode(text, currentFormat));
      }
    }
  }
  
  if (children.length === 0) {
      children.push(createTextNode(''));
  }

  return children;
};

const convertHtmlToLexical = (html: string) => {
  const rootChildren = [];
  
  // Split by block tags
  // We look for <h2>, <h3>, <p>, <ul>, <ol>
  const blockRegex = /(<(?:h[23]|p|ul|ol)>.*?<\/(?:h[23]|p|ul|ol)>)/gs;
  const blocks = html.match(blockRegex) || [];

  for (const block of blocks) {
    if (block.startsWith('<h2>')) {
      const content = block.replace(/<\/?h2>/g, '');
      rootChildren.push({
        type: 'heading',
        tag: 'h2',
        format: '',
        indent: 0,
        version: 1,
        children: parseInline(content)
      });
    } else if (block.startsWith('<h3>')) {
      const content = block.replace(/<\/?h3>/g, '');
      rootChildren.push({
        type: 'heading',
        tag: 'h3',
        format: '',
        indent: 0,
        version: 1,
        children: parseInline(content)
      });
    } else if (block.startsWith('<p>')) {
      const content = block.replace(/<\/?p>/g, '');
      rootChildren.push({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        children: parseInline(content)
      });
    } else if (block.startsWith('<ul>') || block.startsWith('<ol>')) {
      const isOrdered = block.startsWith('<ol>');
      const listType = isOrdered ? 'number' : 'bullet';
      const tag = isOrdered ? 'ol' : 'ul';
      
      // Extract list items
      const itemRegex = /<li>(.*?)<\/li>/gs;
      const items = block.match(itemRegex) || [];
      
      const listChildren = items.map(item => {
        const content = item.replace(/<\/?li>/g, '');
        return {
          type: 'listitem',
          format: '',
          indent: 0,
          version: 1,
          value: 1,
          children: parseInline(content)
        };
      });

      rootChildren.push({
        type: 'list',
        listType: listType,
        start: 1,
        tag: tag,
        format: '',
        indent: 0,
        version: 1,
        children: listChildren
      });
    }
  }

  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      children: rootChildren,
      direction: 'ltr',
    }
  };
};

async function seedBlogs() {
  const payload = await getPayloadClient();
  console.log('Starting blog seed...');

  // 1. Seed Categories
  const categoryMap = new Map<string, string>(); // slug -> id

  for (const cat of BLOG_CATEGORIES) {
    console.log(`Processing category: ${cat.slug}`);
    
    const existing = await payload.find({
      collection: 'categories',
      where: {
        slug: { equals: cat.slug }
      }
    });

    let catId: string;
    if (existing.docs.length > 0) {
      catId = existing.docs[0].id as string;
      console.log(`  - Found existing category: ${catId}`);
      // Update type to blog just in case
      await payload.update({
        collection: 'categories',
        id: catId,
        data: { type: 'blog' }
      });
    } else {
      const newCat = await payload.create({
        collection: 'categories',
        data: {
          name: cat.name.en,
          slug: cat.slug,
          type: 'blog', // Ensure type is set to blog
        }
      });
      catId = newCat.id as string;
      console.log(`  - Created new category: ${catId}`);
    }
    categoryMap.set(cat.slug, catId);
  }

  // 2. Get a User for Author
  const users = await payload.find({
    collection: 'users',
    limit: 1,
  });
  
  if (users.docs.length === 0) {
    console.error('No users found. Please create a user first.');
    process.exit(1);
  }
  const authorId = users.docs[0].id;
  console.log(`Using author ID: ${authorId}`);

  // 3. Seed Posts
  for (const post of BLOG_POSTS) {
    console.log(`Processing post: ${post.slug}`);

    const existing = await payload.find({
      collection: 'posts',
      where: {
        slug: { equals: post.slug }
      }
    });

    if (existing.docs.length > 0) {
      console.log(`  - Post already exists, updating content.`);
      const postId = existing.docs[0].id;
      
      // Map category slug to ID
      const catSlug = typeof post.category === 'string' ? post.category : (post.category as any)?.slug;
      const catId = categoryMap.get(catSlug);

      await payload.update({
        collection: 'posts',
        id: postId,
        data: {
          content: convertHtmlToLexical(post.content.vi),
          categories: catId ? [catId] : [],
        }
      });
      continue;
    }

    // Map category slug to ID
    // The data has 'category' as a string (slug)
    const catSlug = typeof post.category === 'string' ? post.category : (post.category as any)?.slug;
    const catId = categoryMap.get(catSlug);

    await payload.create({
      collection: 'posts',
      data: {
        title: post.title.vi,
        slug: post.slug,
        excerpt: post.excerpt.vi,
        content: convertHtmlToLexical(post.content.vi),
        status: 'published',
        publishedDate: post.publishedDate,
        author: authorId,
        categories: catId ? [catId] : [],
        // image: we skip image for now as we don't have media IDs
      }
    });
    console.log(`  - Created post: ${post.slug}`);
  }

  console.log('Seed completed successfully!');
  process.exit(0);
}

seedBlogs();
