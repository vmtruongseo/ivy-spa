import { getPayload } from 'payload'
import config from '../../payload.config'

const LOCATIONS_DATA = [
  {
    id: "mississauga",
    name: { en: "Mississauga", vi: "Mississauga" },
    type: 'physical',
    isPrimary: true,
    address: {
      street: "800 Dundas Street E., Unit 101",
      city: "Mississauga",
      province: "ON",
      postalCode: "L4Y 2B6",
      country: "Canada"
    },
    phone: "905-232-7899",
    email: "IvyBeautyAndSpa@gmail.com",
    openingHours: {
        en: "Mon-Sun: 9:00 AM - 8:00 PM",
        vi: "Thứ 2 - CN: 9:00 - 20:00"
    },
    slug: "mississauga"
  },
  {
    id: "scarborough",
    name: { en: "Scarborough", vi: "Scarborough" },
    type: 'physical',
    isPrimary: false,
    address: {
      street: "3280 Midland Ave, Unit 19 & 20",
      city: "Scarborough",
      province: "ON",
      postalCode: "M1V 5E7",
      country: "Canada"
    },
    phone: "416-397-1999",
    email: "IvyBeautyAndSpa@gmail.com",
    openingHours: {
        en: "Mon-Sun: 9:00 AM - 8:00 PM",
        vi: "Thứ 2 - CN: 9:00 - 20:00"
    },
    slug: "scarborough"
  },
  {
    id: "north-york",
    name: { en: "North York", vi: "North York" },
    type: 'physical',
    isPrimary: false,
    address: {
      street: "3240 Dufferin Street, Unit 7",
      city: "North York",
      province: "ON",
      postalCode: "M6A 2T3",
      country: "Canada"
    },
    phone: "416-789-9999",
    email: "IvyBeautyAndSpa@gmail.com",
    openingHours: {
        en: "Mon-Sun: 9:00 AM - 8:00 PM",
        vi: "Thứ 2 - CN: 9:00 - 20:00"
    },
    slug: "north-york"
  },
  {
    name: { vi: 'Tư vấn Trực tuyến', en: 'Online Consultation' },
    type: 'virtual',
    isPrimary: false,
    address: {
      street: 'Online',
      city: 'Internet',
      province: 'Global',
      country: 'Global'
    },
    phone: '19001234',
    email: 'online@ivyspa.com',
    slug: 'online-consultation'
  }
]

async function seedLocations() {
  const payload = await getPayload({ config })

  console.log('Seeding Locations...')

  const existingLocations = await payload.find({
    collection: 'locations',
    limit: 100,
  })

  for (const locData of LOCATIONS_DATA) {
    // Check by Vietnamese name as a proxy for uniqueness
    const exists = existingLocations.docs.find(l => (l.name as any) === locData.name.vi || (l.name as any)?.vi === locData.name.vi)
    
    if (!exists) {
      console.log(`Creating location: ${locData.name.vi}`)
      // Create with Vietnamese locale
      const createdLoc = await payload.create({
        collection: 'locations',
        data: {
            ...locData,
            name: locData.name.vi,
            openingHours: (locData as any).openingHours?.vi,
        } as any,
        locale: 'vi'
      })

      // Update with English locale
      await payload.update({
          collection: 'locations',
          id: createdLoc.id,
          data: {
              name: locData.name.en,
              openingHours: (locData as any).openingHours?.en,
          },
          locale: 'en'
      })
    } else {
      console.log(`Location exists: ${locData.name.vi}`)
      
      // Update Vietnamese
      await payload.update({
        collection: 'locations',
        id: exists.id,
        data: {
            type: locData.type as any,
            openingHours: (locData as any).openingHours?.vi,
        },
        locale: 'vi'
      })

      // Update English
      await payload.update({
        collection: 'locations',
        id: exists.id,
        data: {
            openingHours: (locData as any).openingHours?.en,
        },
        locale: 'en'
      })
    }
  }
  
  console.log('Locations seeded.')
  process.exit(0)
}

seedLocations()
