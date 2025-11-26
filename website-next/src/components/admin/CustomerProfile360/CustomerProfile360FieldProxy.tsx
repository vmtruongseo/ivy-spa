'use client'

import dynamic from 'next/dynamic'

const CustomerProfile360Field = dynamic(() => import('./CustomerProfile360Field'), { 
  ssr: false,
  loading: () => <p>Loading 360 Profile...</p>
})

export default CustomerProfile360Field
