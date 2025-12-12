import { getPayload } from 'payload'
import config from '../payload.config'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.resolve(__dirname, '../.env') })
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

process.env.PAYLOAD_CONFIG_PATH = path.resolve(__dirname, '../payload.config.js')

const data = [
  {
    category: 'Facial Care',
    services: [
      { name: "Ivy's Signature Facial", price: 125 },
      { name: "Snow White Facial", price: 250 },
      { name: "Golden Time Facial", price: 250 },
      { name: "Nano Diamond Silk Facial", price: 250 },
      { name: "Collagen Eye Treatment", price: 100 },
      { name: "Hydra Facial", price: 250 },
      { name: "Back Facial", price: 290 },
      { name: "Lift & Tone", price: 250 },
      { name: "Silk'n Skin", price: 250 },
      { name: "Eye Care", price: 100 },
    ]
  },
  {
    category: 'Relaxing Massage',
    services: [
      { name: "Hot Stone & Herbal Massage", price: 100 },
      { name: "Herbal Foot Massage", price: 100 },
    ]
  },
  {
    category: 'Relaxing Head Spa',
    services: [
      { name: "Traditional Relaxing Hair Wash", price: 120 },
    ]
  },
  {
    category: 'Value Packages',
    services: [
      { name: "Combo Facial & Body Massage", price: 190 },
      { name: "Combo Facial + Traditional Relaxing Hair Wash", price: 190 },
      { name: "Combo Body Massage + Relaxing Hair Wash", price: 190 },
      { name: "Combo Facial & Foot Massage", price: 190 },
      { name: "Combo Relaxing Hair Wash & Foot Massage", price: 190 },
      { name: "Combo Full Body Massages (Body + Foot)", price: 190 },
      { name: "Combo 3 Facial + Body Massage + Relaxing Shampoo & Hair Wash", price: 280 },
      { name: "Combo 4 Facial + Body Massage + Relaxing Shampoo & Hair Wash + Foot Massage", price: 360 },
    ]
  },
  {
    category: 'Acne Treatment',
    services: [
      { name: "Acne Treatment Facial", price: 250 },
      { name: "Acne - Single Treatment", price: 200 },
      { name: "Goodbye Acne Package", price: 4000 },
    ]
  },
  {
    category: 'Skin Treatment',
    services: [
      { name: "Skin Maintenance (L.T Duong Da)", price: 0 },
      { name: "CO2 Fractional Laser", price: 600 },
      { name: "Skin Detox", price: 500 },
      { name: "Skin Restoration", price: 1000 },
      { name: "Single Skin Tag / Mole Removal", price: 50 },
      { name: "Whitening VIP", price: 1800 },
      { name: "Skin Consultation", price: 0 },
    ]
  },
  {
    category: 'Body Treatments',
    services: [
      { name: "Full Body Scrub & Whitening", price: 2000 },
      { name: "Armpit Odor & Darken", price: 1200 },
      { name: "Keratosis Pilaris", price: 2500 },
      { name: "Back Acne & Folliculitis Package", price: 4000 },
      { name: "Maintenance Visit", price: 0 },
    ]
  },
  {
    category: 'Belly Contouring',
    services: [
      { name: "Single Treatment", price: 160 },
      { name: "Package of 10 Treatments", price: 1600 },
    ]
  },
  {
    category: 'Permanent Makeup',
    services: [
      { name: "Eyebrows Correction", price: 650 },
      { name: "Hairstroke Brows", price: 600 },
      { name: "Ombre Brows", price: 650 },
      { name: "Combo Brows Color Removal & Correction", price: 1200 },
      { name: "Combo Eyeliners", price: 650 },
      { name: "Top Liner", price: 500 },
      { name: "Bottom Liner", price: 350 },
      { name: "Lips Tattoo", price: 650 },
      { name: "Brows/ Lips Touch Up", price: 0 },
      { name: "Brows/Lips Laser Removal", price: 0 },
      { name: "Permanent Makeup Consultation", price: 0 },
    ]
  },
  {
    category: 'Eyelash Extensions',
    services: [
      { name: "Classic Fullset", price: 120 },
      { name: "Classic Refill", price: 60 },
      { name: "Volume Fullset", price: 170 },
      { name: "Volume Refill", price: 85 },
      { name: "Mega Volume Fullset", price: 200 },
      { name: "Mega Volume Refill", price: 100 },
      { name: "Lash Removal", price: 35 },
      { name: "Lash Tint", price: 80 },
      { name: "Lash Lift", price: 80 },
    ]
  },
  {
    category: 'Waxing',
    services: [
      { name: "Eyebrows", price: 15 },
      { name: "Upper Lip", price: 12 },
      { name: "Abdomen", price: 30 },
      { name: "Back", price: 45 },
      { name: "Bikini", price: 30 },
      { name: "Brazilian", price: 60 },
      { name: "Chest", price: 45 },
      { name: "Chin", price: 12 },
      { name: "Fingers & Toes", price: 15 },
      { name: "Full Arms", price: 45 },
      { name: "Full Face", price: 40 },
      { name: "Full Legs", price: 60 },
      { name: "Half Arms", price: 20 },
      { name: "Half Legs", price: 30 },
      { name: "Under Arms", price: 20 },
      { name: "Neckline", price: 15 },
    ]
  },
  {
    category: 'Laser Hair Removal',
    services: [
      { name: "Abdomen", price: 165 },
      { name: "Areola & Breast", price: 75 },
      { name: "Lip Around", price: 65 },
      { name: "Bikini Line", price: 115 },
      { name: "Brazilian", price: 115 },
      { name: "Cheeks/Sideburns", price: 95 },
      { name: "Chest", price: 210 },
      { name: "Chin", price: 75 },
      { name: "Chin & Anterior", price: 95 },
      { name: "Fingers & Toes", price: 55 },
      { name: "Full Arms", price: 135 },
      { name: "Full Back", price: 165 },
      { name: "Full Body", price: 425 },
      { name: "Full Face", price: 120 },
      { name: "Full Legs", price: 290 },
      { name: "Under Arms", price: 105 },
      { name: "Lower Legs", price: 155 },
      { name: "Neck", price: 105 },
      { name: "Laser Maintenance", price: 0 },
    ]
  }
]

const updateServices = async () => {
  const payload = await getPayload({ config })

  console.log('Deleting existing services...')
  const services = await payload.find({
    collection: 'services',
    limit: 1000,
  })
  
  for (const service of services.docs) {
    await payload.delete({
      collection: 'services',
      id: service.id,
    })
  }
  console.log(`Deleted ${services.docs.length} services.`)

  console.log('Deleting existing service categories...')
  const categories = await payload.find({
    collection: 'categories',
    where: {
      type: {
        equals: 'service',
      },
    },
    limit: 1000,
  })

  for (const category of categories.docs) {
    await payload.delete({
      collection: 'categories',
      id: category.id,
    })
  }
  console.log(`Deleted ${categories.docs.length} categories.`)

  console.log('Creating new categories and services...')
  
  for (const group of data) {
    const categorySlug = group.category.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '')
    
    console.log(`Creating category: ${group.category}`)
    // Create with default locale (en)
    const category = await payload.create({
      collection: 'categories',
      data: {
        name: group.category,
        slug: categorySlug,
        type: 'service',
      },
    })
    
    // Update for Vietnamese locale
    await payload.update({
      collection: 'categories',
      id: category.id,
      data: {
        name: group.category,
      },
      locale: 'vi',
    })

    for (const service of group.services) {
      let serviceSlug = service.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '')
      
      // Append category slug to ensure uniqueness for generic names (e.g. Abdomen, Back)
      // or just check if it exists? simpler to just append category slug for now or make it unique
      // Let's append category slug if it's a common name or just always?
      // Always appending might make URLs long.
      // Let's try to append only if it duplicates? No, I can't easily check in this loop without query.
      // I'll append category slug to ALL services to be safe and consistent.
      // Actually, let's just append it.
      serviceSlug = `${serviceSlug}-${categorySlug}`

      console.log(`  Creating service: ${service.name} - $${service.price}`)
      // Create with default locale (en)
      const createdService = await payload.create({
        collection: 'services',
        data: {
          name: service.name,
          slug: serviceSlug,
          price: service.price,
          category: category.id,
          classification: 'wellness',
          duration: 60,
        },
      })

      // Update for Vietnamese locale
      await payload.update({
        collection: 'services',
        id: createdService.id,
        data: {
          name: service.name,
        },
        locale: 'vi',
      })
    }
  }

  console.log('Done!')
  process.exit(0)
}

updateServices()
