export interface User {
  id: string
  email: string
  name?: string
  role: string
  wallet: number
  referralCode: string
  referredBy?: string
}

export interface Product {
  id: string
  name: string
  description: string
  price: number
  image: string
  fileUrl?: string
  category: string
  active: boolean
}

export interface Order {
  id: string
  userId: string
  status: 'pending' | 'processing' | 'completed' | 'cancelled'
  total: number
  paymentMethod: string
  paymentProof?: string
  createdAt: string
  items: OrderItem[]
  user?: User
}

export interface OrderItem {
  id: string
  productId: string
  product: Product
  price: number
  quantity: number
}

export interface CartItem {
  productId: string
  quantity: number
  product: Product
}

export interface PaymentMethod {
  id: string
  name: string
  details: string
  active: boolean
}

export interface WalletRequest {
  id: string
  userId: string
  user?: User
  amount: number
  status: 'pending' | 'approved' | 'rejected'
  paymentMethod: string
  proofImage?: string
  notes?: string
  adminNotes?: string
  createdAt: string
  updatedAt: string
}

export interface Referral {
  id: string
  referrerId: string
  referrer?: User
  referredEmail: string
  referredName?: string
  createdAt: string
  earnings: ReferralEarning[]
}

export interface ReferralEarning {
  id: string
  referralId: string
  amount: number
  percentage: number
  description: string
  createdAt: string
}

export interface ReferralStats {
  totalReferrals: number
  totalEarnings: number
  referrals: Referral[]
}
