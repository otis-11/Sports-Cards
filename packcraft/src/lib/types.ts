export type Sport = "baseball" | "football" | "basketball"
export type CardCondition = "mint" | "near_mint" | "excellent" | "very_good" | "good" | "fair" | "poor"
export type PackStatus = "draft" | "assembled" | "listed" | "sold"
export type SellChannel = "ebay" | "facebook" | "local" | "other"
export type SlotType = "anchor" | "semi_notable" | "common" | "rookie" | "insert"

export interface Lot {
  id: string
  source: string
  datePurchased: string
  totalCost: number
  cardCount: number
  notes: string
  // Lot-level defaults — cards inherit these so you only log star player names
  defaultSport: Sport
  defaultEra: string
  defaultYear: number
  defaultSet: string
  defaultCondition: CardCondition
  createdAt: string
}

export interface Card {
  id: string
  lotId: string
  player: string
  year: number
  setName: string
  sport: Sport
  condition: CardCondition
  photoUrl: string | null
  nostalgiaScore: number
  visualScore: number
  anchorRating: number
  estimatedValue: number
  status: "available" | "allocated" | "sold"
  createdAt: string
}

export interface SlotDefinition {
  type: SlotType
  label: string
  count: number
}

export interface PackTemplate {
  id: string
  name: string
  description: string
  sport: Sport | "mixed"
  era: string
  slotDefinitions: SlotDefinition[]
  targetPrice: number
  packagingCost: number
  createdAt: string
}

export interface Pack {
  id: string
  templateId: string
  status: PackStatus
  sellPrice: number
  channel: SellChannel | null
  soldDate: string | null
  packagingCost: number
  shippingCost: number
  buyerName: string | null
  qrCode: string | null
  createdAt: string
}

export interface PackCard {
  id: string
  packId: string
  cardId: string
  slotType: SlotType
}

export interface StorefrontListing {
  id: string
  packId: string
  publicUrl: string
  packDna: PackDna
  isActive: boolean
  createdAt: string
}

export interface PackDna {
  totalCards: number
  sport: Sport | "mixed"
  era: string
  brands: string[]
  composition: { label: string; count: number }[]
  estimatedValue: number
}

// Computed types
export interface CardWithLot extends Card {
  lot: Lot
  costBasis: number // lot.totalCost / lot.cardCount
}

export interface PackWithDetails extends Pack {
  template: PackTemplate
  cards: (PackCard & { card: Card })[]
  totalCardCost: number
  totalCost: number
  margin: number
  marginPercent: number
}
