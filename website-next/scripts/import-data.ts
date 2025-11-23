
import { getPayloadClient } from '../lib/payload';
import { convertHtmlToLexical } from '../lib/html-to-lexical';
import path from 'path';
import fs from 'fs';

async function importData() {
  const payload = await getPayloadClient();
  const dataDir = path.resolve(__dirname, '../../Website/assets/data');

  console.log('🚀 Starting Data Import...');

  // Helper to read JSON
  const readJson = (filename: string) => {
    const filePath = path.join(dataDir, filename);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '');
      try {
        return JSON.parse(content);
      } catch (e) {
        console.error(`❌ Error parsing ${filename}:`, e);
        return null;
      }
    }
    console.warn(`⚠️ File not found: ${filename}`);
    return null;
  };

  // Helper to localize array fields
  const localizeArray = (array: any[], locale: 'en' | 'vi', fieldsToLocalize: string[]) => {
      if (!array) return [];
      return array.map(item => {
          const newItem = { ...item };
          for (const field of fieldsToLocalize) {
              if (newItem[field] && typeof newItem[field] === 'object') {
                  newItem[field] = newItem[field][locale] || newItem[field];
              }
          }
          return newItem;
      });
  };

  const categoryMap = new Map<string, string>(); // id -> payloadID
  const blogCategoryMap = new Map<string, string>(); // id -> payloadID

  // 1. Import Categories (from services.json)
  const servicesData = readJson('services.json');
  if (servicesData && servicesData.categories) {
    console.log(`📦 Importing ${servicesData.categories.length} Service Categories...`);
    for (const cat of servicesData.categories) {
      const existing = await payload.find({
        collection: 'categories',
        where: { id: { equals: cat.id } },
      });

      let docId;
      const dataEn = {
        id: cat.id,
        slug: cat.id,
        name: cat.name?.en || cat.name,
        description: cat.description?.en || cat.description,
        icon: cat.icon,
        imageUrl: cat.image,
        type: 'service',
      };

      if (existing.totalDocs > 0) {
        docId = existing.docs[0].id;
        await payload.update({
          collection: 'categories',
          id: docId,
          data: { ...dataEn, type: dataEn.type as 'service' | 'product' | 'both' | null },
          locale: 'en',
        });
      } else {
        const newDoc = await payload.create({
          collection: 'categories',
          data: { ...dataEn, type: dataEn.type as 'service' | 'product' | 'both' | null },
          locale: 'en',
          draft: false,
        });
        docId = newDoc.id;
      }

      const dataVi = {
        name: cat.name?.vi,
        description: cat.description?.vi,
      };
      
      if (dataVi.name) {
          await payload.update({
              collection: 'categories',
              id: docId,
              data: dataVi,
              locale: 'vi',
          });
      }
      categoryMap.set(cat.id, String(docId));
    }
  }

  // 2. Import Categories (from products.json)
  const productsData = readJson('products.json');
  if (productsData && productsData.categories) {
      console.log(`📦 Importing ${productsData.categories.length} Product Categories...`);
      for (const cat of productsData.categories) {
          const existing = await payload.find({
              collection: 'categories',
              where: { id: { equals: cat.id } },
          });

          let docId;
          const dataEn = {
              id: cat.id,
              slug: cat.id,
              name: cat.name?.en || cat.name,
              description: cat.description?.en || cat.description,
              icon: cat.icon,
              type: 'product',
          };

          if (existing.totalDocs > 0) {
              docId = existing.docs[0].id;
              await payload.update({
                  collection: 'categories',
                  id: docId,
                  data: { ...dataEn, type: dataEn.type as 'service' | 'product' | 'both' | null },
                  locale: 'en',
              });
          } else {
              const newDoc = await payload.create({
                  collection: 'categories',
                  data: { ...dataEn, type: dataEn.type as 'service' | 'product' | 'both' | null },
                  locale: 'en',
                  draft: false,
              });
              docId = newDoc.id;
          }

          const dataVi = {
              name: cat.name?.vi,
              description: cat.description?.vi,
          };

          if (dataVi.name) {
              await payload.update({
                  collection: 'categories',
                  id: docId,
                  data: dataVi,
                  locale: 'vi',
              });
          }
          categoryMap.set(cat.id, String(docId));
      }
  }

  // 3. Import Services
  if (servicesData && servicesData.services) {
    console.log(`📦 Importing ${servicesData.services.length} Services...`);
    for (const service of servicesData.services) {
      const existing = await payload.find({
        collection: 'services',
        where: { slug: { equals: service.id } },
      });

      const categoryId = categoryMap.get(service.category);

      const dataEn = {
        name: service.name?.en || service.name,
        price: service.price,
        category: categoryId,
        imageUrl: service.image,
        description: convertHtmlToLexical(service.description?.en || ''),
        duration: service.duration,
        slug: service.id,
        highlights: localizeArray(service.highlights, 'en', ['text']), 
        benefits: localizeArray(service.benefits, 'en', ['title', 'description']), 
      };

      let docId;
      if (existing.totalDocs > 0) {
        docId = existing.docs[0].id;
        await payload.update({
          collection: 'services',
          id: docId,
          data: dataEn,
          locale: 'en',
        });
      } else {
        const newDoc = await payload.create({
          collection: 'services',
          data: dataEn,
          locale: 'en',
          draft: false,
        });
        docId = newDoc.id;
      }

      const dataVi = {
        name: service.name?.vi,
        description: convertHtmlToLexical(service.description?.vi || ''),
        highlights: localizeArray(service.highlights, 'vi', ['text']),
        benefits: localizeArray(service.benefits, 'vi', ['title', 'description']),
      };

      await payload.update({
          collection: 'services',
          id: docId,
          data: dataVi,
          locale: 'vi',
      });
    }
  }

  // 4. Import Products
  if (productsData && productsData.products) {
      console.log(`📦 Importing ${productsData.products.length} Products...`);
      for (const product of productsData.products) {
          const existing = await payload.find({
              collection: 'products',
              where: { slug: { equals: product.id } },
          });

          const categoryId = categoryMap.get(product.category);

          const dataEn = {
              name: product.name?.en || product.name,
              price: product.price,
              imageUrl: product.image,
              description: convertHtmlToLexical(product.description?.en || ''),
              slug: product.id,
              category: categoryId as string, 
              brand: product.brand,
              volume: product.volume,
              howToUse: product.howToUse?.en || product.howToUse, 
              ingredients: product.ingredients?.en || product.ingredients, 
              shortDescription: product.shortDescription?.en || product.shortDescription,
              inStock: product.inStock,
              stockQuantity: product.stockQuantity,
              featured: product.featured,
              bestseller: product.bestseller,
              new: product.new,
              tags: product.tags ? product.tags.map((t: string) => ({ tag: t })) : [],
          };

          let docId;
          if (existing.totalDocs > 0) {
              docId = existing.docs[0].id;
              await payload.update({
                  collection: 'products',
                  id: docId,
                  data: dataEn,
                  locale: 'en',
              });
          } else {
              const newDoc = await payload.create({
                  collection: 'products',
                  data: dataEn,
                  locale: 'en',
                  draft: false,
              });
              docId = newDoc.id;
          }

          const dataVi = {
              name: product.name?.vi,
              description: convertHtmlToLexical(product.description?.vi || ''),
              howToUse: product.howToUse?.vi,
              ingredients: product.ingredients?.vi,
              shortDescription: product.shortDescription?.vi,
          };

          await payload.update({
              collection: 'products',
              id: docId,
              data: dataVi,
              locale: 'vi',
          });
      }
  }

  // 5. Import Blogs
  const blogData = readJson('blog.json');
  
  // 5a. Import Blog Categories
  if (blogData && blogData.categories) {
      console.log(`📦 Importing ${blogData.categories.length} Blog Categories...`);
      for (const cat of blogData.categories) {
          const existing = await payload.find({
              collection: 'blog-categories',
              where: { name: { equals: cat.name?.en || cat.name } }, // No ID in blog categories usually, or use name
          });

          let docId;
          const dataEn = {
              name: cat.name?.en || cat.name,
              icon: cat.icon,
              color: cat.color,
          };

          if (existing.totalDocs > 0) {
              docId = existing.docs[0].id;
              await payload.update({
                  collection: 'blog-categories',
                  id: docId,
                  data: dataEn,
                  locale: 'en',
              });
          } else {
              const newDoc = await payload.create({
                  collection: 'blog-categories',
                  data: dataEn,
                  locale: 'en',
                  draft: false,
              });
              docId = newDoc.id;
          }

          const dataVi = {
              name: cat.name?.vi,
          };
          
          if (dataVi.name) {
              await payload.update({
                  collection: 'blog-categories',
                  id: docId,
                  data: dataVi,
                  locale: 'vi',
              });
          }
          blogCategoryMap.set(cat.id, String(docId));
      }
  }

  // 5b. Import Blog Posts
  if (blogData && blogData.posts) {
      console.log(`📦 Importing ${blogData.posts.length} Blog Posts...`);
      for (const post of blogData.posts) {
          const existing = await payload.find({
              collection: 'blogs',
              where: { slug: { equals: post.id } },
          });

          const tags = post.tags ? post.tags.map((t: string) => ({ tag: t })) : [];
          const categoryId = blogCategoryMap.get(post.category);

          const dataEn = {
              title: post.title?.en || post.title,
              slug: post.id,
              imageUrl: post.image,
              excerpt: post.excerpt?.en || post.excerpt,
              content: convertHtmlToLexical(post.content?.en || ''),
              date: post.date,
              tags: tags,
              category: categoryId ? [categoryId] : [],
          };

          let docId;
          if (existing.totalDocs > 0) {
              docId = existing.docs[0].id;
              await payload.update({
                  collection: 'blogs',
                  id: docId,
                  data: dataEn,
                  locale: 'en',
              });
          } else {
              const newDoc = await payload.create({
                  collection: 'blogs',
                  data: dataEn,
                  locale: 'en',
              });
              docId = newDoc.id;
          }

          const dataVi = {
              title: post.title?.vi,
              excerpt: post.excerpt?.vi,
              content: convertHtmlToLexical(post.content?.vi || ''),
          };

          await payload.update({
              collection: 'blogs',
              id: docId,
              data: dataVi,
              locale: 'vi',
          });
      }
  }

  // 6. Import Reviews
  const reviewsData = readJson('reviews.json');
  if (reviewsData && reviewsData.reviews) {
      console.log(`📦 Importing ${reviewsData.reviews.length} Reviews...`);
      for (const review of reviewsData.reviews) {
          const existing = await payload.find({
              collection: 'reviews',
              where: { id: { equals: review.id } },
          });

          const data = {
              id: review.id,
              reviewerName: review.author,
              author: review.author,
              rating: review.rating,
              content: review.content, 
              date: review.date,
              serviceId: review.serviceId,
              platform: review.platform,
              avatarUrl: review.avatar,
              images: review.images ? review.images.map((img: string) => ({ url: img })) : [],
          };

          if (existing.totalDocs > 0) {
              await payload.update({
                  collection: 'reviews',
                  id: existing.docs[0].id,
                  data: data,
              });
          } else {
              await payload.create({
                  collection: 'reviews',
                  data: data,
                  draft: false,
              });
          }
      }
  }

  console.log('✅ Data Import Complete!');
  process.exit(0);
}

importData();
