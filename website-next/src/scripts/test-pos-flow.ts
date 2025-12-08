import { getPayload } from 'payload'
import config from '../../payload.config'

async function testPOSFlow() {
  const payload = await getPayload({ config })

  console.log('🛒 Starting POS Flow Test...')

  try {
    // 1. Get a Product
    const products = await payload.find({
      collection: 'products',
      limit: 1,
    })

    if (products.totalDocs === 0) {
      throw new Error('No products found. Cannot test POS.')
    }
    let product = products.docs[0]
    console.log(`✅ Step 1: Found Product "${product.name}" (ID: ${product.id})`)

    // 2. Setup Stock for Testing
    // The system requires: Product -> StockLevel (at Location)
    
    // 2a. Ensure Product has stock management enabled (if applicable)
    // Note: In new system, all products can have stock levels.
    
    console.log(`✅ Step 2: Using Product directly for stock (ID: ${product.id})`)

    // 3. Get a Location
    const locations = await payload.find({
      collection: 'locations',
      limit: 1,
    })
    const location = locations.docs[0]

    // 2c. Create Stock Level
    const initialStock = 100
    // Check if exists first
    const existingStock = await payload.find({
        collection: 'stock-levels',
        where: {
            and: [
                { location: { equals: location.id } },
                { item: { equals: product.id } }
            ]
        }
    })

    if (existingStock.totalDocs > 0) {
        await payload.update({
            collection: 'stock-levels',
            id: existingStock.docs[0].id,
            data: { quantity: initialStock }
        })
    } else {
        await payload.create({
            collection: 'stock-levels',
            data: {
                location: location.id,
                item: product.id,
                quantity: initialStock,
            }
        })
    }
    console.log(`✅ Step 2c: Set Stock Level to ${initialStock} at Location ${location.name}`)

    // 4. Create an Order (Completed)
    const orderQuantity = 5
    const order = await payload.create({
      collection: 'orders',
      data: {
        status: 'completed', // Should trigger stock deduction
        location: location.id,
        customerInfo: {
          fullName: 'Test POS Customer',
          phone: '0909998887',
          email: 'pos@example.com',
        },
        items: [
          {
            type: 'product',
            product: product.id,
            quantity: orderQuantity,
            price: 100000,
          },
        ],
        total: 500000,
        paymentMethod: 'cash',
      },
    })
    console.log(`✅ Step 4: Created Completed Order (Qty: ${orderQuantity})`)

    // 5. Verify Stock Deduction
    // We verify the StockLevel, NOT the Product field (which might be a cached value or unused)
    const updatedStockLevel = await payload.find({
        collection: 'stock-levels',
        where: {
            and: [
                { location: { equals: location.id } },
                { item: { equals: product.id } }
            ]
        }
    })

    const currentQty = updatedStockLevel.docs[0].quantity
    const expectedStock = initialStock - orderQuantity
    
    if (currentQty === expectedStock) {
      console.log(`✅ Step 5: Stock Verification Successful!`)
      console.log(`   - Initial: ${initialStock}`)
      console.log(`   - Sold: ${orderQuantity}`)
      console.log(`   - Current: ${currentQty}`)
    } else {
      throw new Error(`Stock verification failed. Expected ${expectedStock}, got ${currentQty}`)
    }

    console.log('\n🎉 POS Flow Test PASSED!')
    process.exit(0)

  } catch (error) {
    console.error('\n❌ POS Flow Test FAILED:', error)
    process.exit(1)
  }
}

testPOSFlow()
