export interface AdminUser {
  uid: string
  email: string
  displayName: string | null
  photoURL: string | null
  createdAt: string
  banned: boolean
  fanCardCount: number
}

export interface FanCardOrder {
  id: string
  userId: string
  userName: string
  userEmail: string
  cardName: string       // name printed on card
  cardNumber: string     // e.g. JR-074565
  paymentMethod: 'crypto' | 'traditional'
  cryptoCurrency?: 'BTC' | 'ETH' | 'USDT'
  txHash?: string
  amountPaid: number
  currency: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
  downloadUrl?: string
}

export interface FanCardSettings {
  priceUSD: number
  btcAddress: string
  ethAddress: string
  usdtAddress: string   // TRC20 or ERC20
  usdtNetwork: 'TRC20' | 'ERC20'
  enableCrypto: boolean
  enableTraditional: boolean
  traditionalInstructions: string
}

export interface SupportNumber {
  id: string
  label: string         // e.g. "WhatsApp Support", "General Enquiries"
  number: string        // e.g. +2348012345678
  type: 'whatsapp' | 'phone'
  active: boolean
  createdAt: string
}

export interface DashboardStats {
  totalUsers: number
  totalFanCards: number
  pendingOrders: number
  totalRevenue: number
  recentOrders: FanCardOrder[]
}
