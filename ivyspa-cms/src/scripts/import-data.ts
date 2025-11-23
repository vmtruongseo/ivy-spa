import payload from 'payload';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

// Helper to read JSON file
const readJson = (filename: string) => {
  const filePath = path.resolve(__dirname, '../../../Website/assets/data', filename);
  if (!fs.existsSync(filePath)) {
    console.warn(`File not found: ${filePath}`);
    return null;
  }
  const content = fs.readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '');
  return JSON.parse(content);
};

const importData = async () => {
  await payload.init({
    secret: process.env.PAYLOAD_SECRET || 'YOUR_SECRET_KEY',
    local: true,
  });

  console.log('Starting data import...');

  // 1. Import Locations
  const locationsData = readJson('locations.json');
  if (locationsData && locationsData.locations) {
    console.log(`Importing ${locationsData.locations.length} locations...`);
    for (const loc of locationsData.locations) {
      const existing = await payload.find({
        collection: 'locations',
        where: { name: { equals: loc.name.en } },
      });

      if (existing.totalDocs === 0) {
        const newLoc = await payload.create({
          collection: 'locations',
          data: {
            name: loc.name.en,
            isPrimary: loc.isPrimary,
            address: {
                ...loc.address,
                full: loc.address.full.en
            },
            phone: loc.phone,
            email: loc.email,
            mapUrl: loc.mapUrl,
            hours: {
                monday: { ...loc.hours.monday, display: loc.hours.monday.display.en },
                tuesday: { ...loc.hours.tuesday, display: loc.hours.tuesday.display.en },
                wednesday: { ...loc.hours.wednesday, display: loc.hours.wednesday.display.en },
                thursday: { ...loc.hours.thursday, display: loc.hours.thursday.display.en },
                friday: { ...loc.hours.friday, display: loc.hours.friday.display.en },
                saturday: { ...loc.hours.saturday, display: loc.hours.saturday.display.en },
                sunday: { ...loc.hours.sunday, display: loc.hours.sunday.display.en },
            },
          },
        });

        await payload.update({
            collection: 'locations',
            id: newLoc.id,
            data: {
                name: loc.name.vi,
                address: {
                    full: loc.address.full.vi
                },
                hours: {
                    monday: { display: loc.hours.monday.display.vi },
                    tuesday: { display: loc.hours.tuesday.display.vi },
                    wednesday: { display: loc.hours.wednesday.display.vi },
                    thursday: { display: loc.hours.thursday.display.vi },
                    friday: { display: loc.hours.friday.display.vi },
                    saturday: { display: loc.hours.saturday.display.vi },
                    sunday: { display: loc.hours.sunday.display.vi },
                }
            },
            locale: 'vi'
        });
      }
    }
  }

  // 2. Import Categories (Service Categories)
  const servicesData = readJson('services.json');
  const categoryMap = new Map<string, string>();

  if (servicesData && servicesData.categories) {
    console.log(`Importing ${servicesData.categories.length} service categories...`);
    for (const cat of servicesData.categories) {
      const existing = await payload.find({
        collection: 'categories',
        where: { name: { equals: cat.name.en } },
      });

      let catId;
      if (existing.totalDocs === 0) {
        const newCat = await payload.create({
          collection: 'categories',
          data: {
            name: cat.name.en,
            icon: cat.icon,
            imageUrl: cat.image,
            description: cat.description?.en,
            type: 'service',
          },
        });
        
        await payload.update({
            collection: 'categories',
            id: newCat.id,
            data: {
                name: cat.name.vi,
                description: cat.description?.vi
            },
            locale: 'vi'
        });

        catId = newCat.id;
      } else {
        catId = existing.docs[0].id;
      }
      categoryMap.set(cat.id, catId as string);
      console.log(`Mapped Category: ${cat.id} -> ${catId}`);
    }
  }

  // 3. Import Services
  const serviceMap = new Map<string, string>();
  if (servicesData && servicesData.services) {
    console.log(`Importing ${servicesData.services.length} services...`);
    for (const service of servicesData.services) {
      const existing = await payload.find({
        collection: 'services',
        where: { name: { equals: service.name.en } },
      });

      let serviceId;
      if (existing.totalDocs === 0) {
        const newService = await payload.create({
          collection: 'services',
          data: {
            name: service.name.en,
            price: service.price,
            category: categoryMap.get(service.categoryId),
            imageUrl: service.image,
            description: [ { children: [ { text: service.description?.en || '' } ] } ],
            duration: service.duration ? parseInt(service.duration) : undefined,
            isFree: service.isFree,
            isFirstTimeOnly: service.isFirstTimeOnly,
          },
        });

        await payload.update({
            collection: 'services',
            id: newService.id,
            data: {
                name: service.name.vi,
                description: [ { children: [ { text: service.description?.vi || '' } ] } ],
            },
            locale: 'vi'
        });

        serviceId = newService.id;
      } else {
        serviceId = existing.docs[0].id;
        // Update existing service to ensure category and other fields are synced
        await payload.update({
            collection: 'services',
            id: serviceId,
            data: {
                category: categoryMap.get(service.categoryId),
                price: service.price,
                imageUrl: service.image,
                duration: service.duration ? parseInt(service.duration) : undefined,
                isFree: service.isFree,
                isFirstTimeOnly: service.isFirstTimeOnly,
            }
        });
        console.log(`Updated existing service: ${service.name.en}`);
      }
      serviceMap.set(service.id, serviceId as string);
      console.log(`Mapped Service: ${service.id} -> ${serviceId} (Category: ${service.categoryId} -> ${categoryMap.get(service.categoryId)})`);
    }
  }

  // 4. Import Blog Categories
  const blogData = readJson('blog.json');
  const blogCategoryMap = new Map<string, string>();

  if (blogData && blogData.categories) {
    console.log(`Importing ${blogData.categories.length} blog categories...`);
    for (const cat of blogData.categories) {
      const existing = await payload.find({
        collection: 'blog-categories',
        where: { name: { equals: cat.name.en } },
      });

      let catId;
      if (existing.totalDocs === 0) {
        const newCat = await payload.create({
          collection: 'blog-categories',
          data: {
            name: cat.name.en,
            icon: cat.icon,
            color: cat.color,
          },
        });

        await payload.update({
            collection: 'blog-categories',
            id: newCat.id,
            data: {
                name: cat.name.vi
            },
            locale: 'vi'
        });

        catId = newCat.id;
      } else {
        catId = existing.docs[0].id;
      }
      blogCategoryMap.set(cat.id, catId as string);
    }
  }

  // 5. Import Blogs
  if (blogData && blogData.posts) {
    console.log(`Importing ${blogData.posts.length} blog posts...`);
    for (const post of blogData.posts) {
      const existing = await payload.find({
        collection: 'blogs',
        where: { slug: { equals: post.slug } },
      });

      if (existing.totalDocs === 0) {
        const categoryIds = post.category 
          ? (Array.isArray(post.category) ? post.category : [post.category])
              .map((c: string) => blogCategoryMap.get(c))
              .filter(Boolean)
          : [];

        const newPost = await payload.create({
          collection: 'blogs',
          data: {
            title: post.title.en,
            slug: post.slug,
            excerpt: post.excerpt.en,
            content: [ { children: [ { text: post.content?.en || '' } ] } ], 
            imageUrl: post.image,
            publishedDate: post.date,
            category: categoryIds,
            tags: post.tags ? post.tags.map((t: string) => ({ tag: t })) : [],
          },
        });

        await payload.update({
            collection: 'blogs',
            id: newPost.id,
            data: {
                title: post.title.vi,
                excerpt: post.excerpt.vi,
                content: [ { children: [ { text: post.content?.vi || '' } ] } ],
            },
            locale: 'vi'
        });
      }
    }
  }

  // 6. Import Staff
  const staffData = readJson('staff.json');
  const staffMap = new Map<string, string>();
  if (Array.isArray(staffData)) {
    console.log(`Importing ${staffData.length} staff members...`);
    for (const member of staffData) {
       const existing = await payload.find({
        collection: 'staff',
        where: { name: { equals: member.name } },
      });

      let staffId;
      if (existing.totalDocs === 0) {
        const newStaff = await payload.create({
          collection: 'staff',
          data: {
            name: member.name,
            role: member.role,
            imageUrl: member.avatar,
            email: member.email,
            order: member.displayOrder,
            specialties: member.specialties ? member.specialties.map((s: string) => ({ specialty: s })) : [],
          },
        });

        await payload.update({
            collection: 'staff',
            id: newStaff.id,
            data: {
                name: member.name,
                role: member.role
            },
            locale: 'vi'
        });
        staffId = newStaff.id;
      } else {
        staffId = existing.docs[0].id;
      }
      if (member.id) {
          staffMap.set(member.id, staffId as string);
      }
    }
  }

  // 7. Import Products
  const productsData = readJson('products.json');
  const productCategoryMap = new Map<string, string>();
  
  if (productsData && productsData.categories) {
      console.log(`Importing ${productsData.categories.length} product categories...`);
      for (const cat of productsData.categories) {
          const existing = await payload.find({
              collection: 'categories',
              where: { name: { equals: cat.name.en } }
          });
          
          let catId;
          if (existing.totalDocs === 0) {
               const newCat = await payload.create({
                  collection: 'categories',
                  data: {
                      name: cat.name.en,
                      icon: cat.icon,
                      description: cat.description?.en,
                      type: 'product',
                  }
               });

               await payload.update({
                   collection: 'categories',
                   id: newCat.id,
                   data: {
                       name: cat.name.vi,
                       description: cat.description?.vi
                   },
                   locale: 'vi'
               });

               catId = newCat.id;
          } else {
              catId = existing.docs[0].id;
              // If category exists and is currently 'service', update to 'both'
              const currentType = existing.docs[0].type;
              if (currentType === 'service') {
                  await payload.update({
                      collection: 'categories',
                      id: catId,
                      data: { type: 'both' }
                  });
                  console.log(`Updated category '${cat.name.en}' type to 'both'`);
              }
          }
          productCategoryMap.set(cat.id, catId as string);
      }
  }

  if (productsData && productsData.products) {
      console.log(`Importing ${productsData.products.length} products...`);
      for (const prod of productsData.products) {
          const existing = await payload.find({
              collection: 'products',
              where: { slug: { equals: prod.slug } }
          });

          if (existing.totalDocs === 0) {
              const newProd = await payload.create({
                  collection: 'products',
                  data: {
                      name: prod.name.en,
                      slug: prod.slug,
                      category: productCategoryMap.get(prod.category),
                      brand: prod.brand,
                      price: prod.price,
                      originalPrice: prod.originalPrice,
                      currency: prod.currency,
                      imageUrl: prod.image,
                      description: [ { children: [ { text: prod.description?.en || '' } ] } ],
                      shortDescription: prod.shortDescription?.en,
                      ingredients: prod.ingredients?.en,
                      howToUse: prod.howToUse?.en,
                      volume: prod.volume,
                      stockQuantity: prod.stockQuantity,
                      inStock: prod.inStock,
                      featured: prod.featured,
                      bestseller: prod.bestseller,
                      new: prod.new,
                      tags: prod.tags ? prod.tags.map((t: string) => ({ tag: t })) : [],
                      rating: prod.rating,
                      reviewCount: prod.reviewCount
                  }
              });

              await payload.update({
                  collection: 'products',
                  id: newProd.id,
                  data: {
                      name: prod.name.vi,
                      description: [ { children: [ { text: prod.description?.vi || '' } ] } ],
                      shortDescription: prod.shortDescription?.vi,
                      ingredients: prod.ingredients?.vi,
                      howToUse: prod.howToUse?.vi,
                  },
                  locale: 'vi'
              });
          }
      }
  }

  // 8. Import Reviews
  const reviewsData = readJson('reviews.json');
  if (reviewsData && reviewsData.reviews) {
      console.log(`Importing ${reviewsData.reviews.length} reviews...`);
      for (const review of reviewsData.reviews) {
          const nameEn = typeof review.reviewerName === 'object' ? review.reviewerName.en : review.reviewerName;
          const nameVi = typeof review.reviewerName === 'object' ? review.reviewerName.vi : review.reviewerName;

          if (!nameEn) {
              console.warn(`Skipping review ${review.id}: Missing reviewer name`);
              continue;
          }

          try {
              const existing = await payload.find({
                  collection: 'reviews',
                  where: { reviewerName: { equals: nameEn } }
              });

              if (existing.totalDocs === 0) {
                  const newReview = await payload.create({
                      collection: 'reviews',
                      data: {
                          reviewerName: nameEn,
                          rating: review.rating,
                          title: review.title?.en || 'Review',
                          content: review.content?.en || '',
                          service: serviceMap.get(review.serviceId),
                          staff: staffMap.get(review.staffId),
                          imageUrl: review.reviewerAvatar,
                          date: review.date || new Date().toISOString(),
                          status: 'approved'
                      }
                  });

                  await payload.update({
                      collection: 'reviews',
                      id: newReview.id,
                      data: {
                          reviewerName: nameVi,
                          title: review.title?.vi,
                          content: review.content?.vi
                      },
                      locale: 'vi'
                  });
              }
          } catch (err) {
              console.error(`Failed to import review ${review.id}:`, err);
          }
      }
  }

  // 9. Import Aftercare
  const aftercareData = readJson('aftercare.json');
  if (aftercareData && aftercareData.aftercareInstructions) {
      console.log(`Importing aftercare instructions...`);
      for (const [serviceId, instructions] of Object.entries(aftercareData.aftercareInstructions)) {
          const mappedServiceId = serviceMap.get(serviceId);
          if (!mappedServiceId) continue;

          const existing = await payload.find({
              collection: 'aftercare',
              where: { service: { equals: mappedServiceId } }
          });

          if (existing.totalDocs === 0) {
              const instrEn = (instructions as any).en;
              const instrVi = (instructions as any).vi;

              const newAftercare = await payload.create({
                  collection: 'aftercare',
                  data: {
                      service: mappedServiceId,
                      title: instrEn.title,
                      description: [ { children: [ { text: instrEn.subtitle || '' } ] } ],
                      instructions: instrEn.instructions ? instrEn.instructions.map((inst: any) => ({
                          timeline: inst.timeline,
                          dos: inst.dos ? inst.dos.map((d: string) => ({ item: d })) : [],
                          donts: inst.donts ? inst.donts.map((d: string) => ({ item: d })) : []
                      })) : []
                  }
              });
              
              await payload.update({
                  collection: 'aftercare',
                  id: newAftercare.id,
                  data: {
                      title: instrVi.title,
                      description: [ { children: [ { text: instrVi.subtitle || '' } ] } ],
                      instructions: instrVi.instructions ? instrVi.instructions.map((inst: any) => ({
                          timeline: inst.timeline,
                          dos: inst.dos ? inst.dos.map((d: string) => ({ item: d })) : [],
                          donts: inst.donts ? inst.donts.map((d: string) => ({ item: d })) : []
                      })) : []
                  },
                  locale: 'vi'
              });
          }
      }
  }

  // 10. Import Galleries
  const galleryData = readJson('before-after-gallery.json');
  if (galleryData && galleryData.gallery) {
      console.log(`Importing ${galleryData.gallery.length} gallery items...`);
      for (const item of galleryData.gallery) {
          const serviceId = serviceMap.get(item.serviceId);
          if (!serviceId) {
              console.warn(`Service not found for gallery item: ${item.serviceId}`);
              continue;
          }

          const newGallery = await payload.create({
              collection: 'galleries',
              data: {
                  title: item.caption.en,
                  service: serviceId,
                  beforeImageUrl: item.before,
                  afterImageUrl: item.after,
                  description: item.caption.en,
              }
          });

          await payload.update({
              collection: 'galleries',
              id: newGallery.id,
              data: {
                  title: item.caption.vi,
                  description: item.caption.vi,
              },
              locale: 'vi'
          });
      }
  }
  
  // 11. Consent Forms
  const consentData = readJson('consent-forms.json');
  if (consentData && consentData.consentForms) {
      console.log(`Importing consent forms...`);
      for (const [key, form] of Object.entries(consentData.consentForms)) {
          const existing = await payload.find({
              collection: 'consent-forms',
              where: { title: { equals: (form as any).title.en } }
          });

          if (existing.totalDocs === 0) {
              const newForm = await payload.create({
                  collection: 'consent-forms',
                  data: {
                      title: (form as any).title.en,
                      description: [ { children: [ { text: (form as any).description.en || '' } ] } ],
                      content: [ { children: [ { text: JSON.stringify((form as any).sections) || '' } ] } ],
                  }
              });

              await payload.update({
                  collection: 'consent-forms',
                  id: newForm.id,
                  data: {
                      title: (form as any).title.vi,
                      description: [ { children: [ { text: (form as any).description.vi || '' } ] } ],
                      content: [ { children: [ { text: JSON.stringify((form as any).sections) || '' } ] } ],
                  },
                  locale: 'vi'
              });
          }
      }
  }

  // 12. Import Beauty Journeys
  const journeyData = readJson('beauty-journeys.json');
  if (journeyData && journeyData.journeys) {
      console.log(`Importing ${journeyData.journeys.length} beauty journeys...`);
      for (const journey of journeyData.journeys) {
          const serviceId = journey.services_used && journey.services_used.length > 0 
              ? serviceMap.get(journey.services_used[0].service_id) 
              : null;

          const newJourney = await payload.create({
              collection: 'beauty-journeys',
              data: {
                  title: journey.review?.title?.en || `Journey of ${journey.customer.name}`,
                  customerName: journey.customer.name,
                  summary: journey.review?.content?.en,
                  service: serviceId,
              }
          });

          await payload.update({
              collection: 'beauty-journeys',
              id: newJourney.id,
              data: {
                  title: journey.review?.title?.vi || `Hành trình của ${journey.customer.name}`,
                  summary: journey.review?.content?.vi,
              },
              locale: 'vi'
          });
      }
  }

  console.log('Import complete!');
  process.exit(0);
};

importData();