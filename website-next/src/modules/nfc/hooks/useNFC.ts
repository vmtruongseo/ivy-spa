'use client'

import { useNFCContext } from '../providers/NFCProvider'

export const useNFC = () => {
  return useNFCContext()
}

