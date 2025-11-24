import { getPayloadClient } from '@/lib/payload'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const payload = await getPayloadClient()
  const { code, cartTotal } = await req.json()

  if (!code) {
    return NextResponse.json({ error: 'Coupon code is required' }, { status: 400 })
  }

  try {
    const result = await payload.find({
      collection: 'coupons',
      where: {
        code: {
          equals: code,
        },
        isActive: {
          equals: true,
        },
      },
    })

    if (result.totalDocs === 0) {
      return NextResponse.json({ isValid: false, message: 'Invalid or inactive coupon' }, { status: 404 })
    }

    const coupon = result.docs[0]
    const now = new Date()

    if (coupon.startDate && new Date(coupon.startDate) > now) {
      return NextResponse.json({ isValid: false, message: 'Coupon is not yet active' }, { status: 400 })
    }

    if (coupon.endDate && new Date(coupon.endDate) < now) {
      return NextResponse.json({ isValid: false, message: 'Coupon has expired' }, { status: 400 })
    }

    if (coupon.usageLimit && (coupon.usedCount || 0) >= coupon.usageLimit) {
      return NextResponse.json({ isValid: false, message: 'Coupon usage limit reached' }, { status: 400 })
    }

    if (coupon.minOrderValue && cartTotal < coupon.minOrderValue) {
      return NextResponse.json({ 
        isValid: false, 
        message: `Minimum order value of ${coupon.minOrderValue} required` 
      }, { status: 400 })
    }

    let discountAmount = 0
    if (coupon.type === 'percentage') {
      discountAmount = (cartTotal * coupon.value) / 100
    } else {
      discountAmount = coupon.value
    }

    // Ensure discount doesn't exceed total
    if (discountAmount > cartTotal) {
      discountAmount = cartTotal
    }

    return NextResponse.json({
      isValid: true,
      discountAmount,
      finalTotal: cartTotal - discountAmount,
      couponCode: coupon.code,
    })

  } catch (error) {
    console.error('Error validating coupon:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
