"use client"

import { useState, useEffect, useCallback } from "react"
import type {
  Lot, Card, PackTemplate, Pack, PackCard, StorefrontListing,
  CardWithLot, PackWithDetails, Sport, SlotType
} from "./types"
import { generateId } from "./utils"

const STORAGE_KEYS = {
  lots: "packcraft_lots",
  cards: "packcraft_cards",
  templates: "packcraft_templates",
  packs: "packcraft_packs",
  packCards: "packcraft_pack_cards",
  storefront: "packcraft_storefront",
} as const

function load<T>(key: string): T[] {
  if (typeof window === "undefined") return []
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function save<T>(key: string, data: T[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(key, JSON.stringify(data))
}

export function useStore() {
  const [lots, setLots] = useState<Lot[]>([])
  const [cards, setCards] = useState<Card[]>([])
  const [templates, setTemplates] = useState<PackTemplate[]>([])
  const [packs, setPacks] = useState<Pack[]>([])
  const [packCards, setPackCards] = useState<PackCard[]>([])
  const [storefront, setStorefront] = useState<StorefrontListing[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setLots(load(STORAGE_KEYS.lots))
    setCards(load(STORAGE_KEYS.cards))
    setTemplates(load(STORAGE_KEYS.templates))
    setPacks(load(STORAGE_KEYS.packs))
    setPackCards(load(STORAGE_KEYS.packCards))
    setStorefront(load(STORAGE_KEYS.storefront))
    setLoaded(true)
  }, [])

  useEffect(() => { if (loaded) save(STORAGE_KEYS.lots, lots) }, [lots, loaded])
  useEffect(() => { if (loaded) save(STORAGE_KEYS.cards, cards) }, [cards, loaded])
  useEffect(() => { if (loaded) save(STORAGE_KEYS.templates, templates) }, [templates, loaded])
  useEffect(() => { if (loaded) save(STORAGE_KEYS.packs, packs) }, [packs, loaded])
  useEffect(() => { if (loaded) save(STORAGE_KEYS.packCards, packCards) }, [packCards, loaded])
  useEffect(() => { if (loaded) save(STORAGE_KEYS.storefront, storefront) }, [storefront, loaded])

  // --- Lots ---
  const addLot = useCallback((data: Omit<Lot, "id" | "createdAt">) => {
    const lot: Lot = { ...data, id: generateId(), createdAt: new Date().toISOString() }
    setLots(prev => [lot, ...prev])
    return lot
  }, [])

  const updateLot = useCallback((id: string, data: Partial<Lot>) => {
    setLots(prev => prev.map(l => l.id === id ? { ...l, ...data } : l))
  }, [])

  const deleteLot = useCallback((id: string) => {
    setLots(prev => prev.filter(l => l.id !== id))
    setCards(prev => prev.filter(c => c.lotId !== id))
  }, [])

  // --- Cards ---
  const addCard = useCallback((data: Omit<Card, "id" | "createdAt" | "nostalgiaScore" | "visualScore" | "anchorRating" | "status">) => {
    const card: Card = {
      ...data,
      id: generateId(),
      nostalgiaScore: computeNostalgiaScore(data.player, data.year, data.sport),
      visualScore: computeVisualScore(data.condition),
      anchorRating: 0,
      status: "available",
      createdAt: new Date().toISOString(),
    }
    card.anchorRating = Math.round((card.nostalgiaScore * 0.6 + card.visualScore * 0.25 + Math.min(card.estimatedValue * 10, 100) * 0.15))
    setCards(prev => [card, ...prev])
    return card
  }, [])

  // Quick-add: just a player name, lot provides all defaults
  const quickAddCard = useCallback((lotId: string, playerName: string) => {
    const lot = lots.find(l => l.id === lotId)
    if (!lot || !playerName.trim()) return null
    const card: Card = {
      id: generateId(),
      lotId,
      player: playerName.trim(),
      year: lot.defaultYear,
      setName: lot.defaultSet,
      sport: lot.defaultSport,
      condition: lot.defaultCondition,
      photoUrl: null,
      estimatedValue: 0,
      nostalgiaScore: computeNostalgiaScore(playerName.trim(), lot.defaultYear, lot.defaultSport),
      visualScore: computeVisualScore(lot.defaultCondition),
      anchorRating: 0,
      status: "available",
      createdAt: new Date().toISOString(),
    }
    card.anchorRating = Math.round((card.nostalgiaScore * 0.6 + card.visualScore * 0.25 + Math.min(card.estimatedValue * 10, 100) * 0.15))
    setCards(prev => [card, ...prev])
    return card
  }, [lots])

  // Batch add: multiple player names at once (newline-separated)
  const batchAddCards = useCallback((lotId: string, playerNames: string): number => {
    const lot = lots.find(l => l.id === lotId)
    if (!lot) return 0
    const names = playerNames
      .split("\n")
      .map(n => n.trim())
      .filter(n => n.length > 0)
    if (names.length === 0) return 0
    const newCards: Card[] = names.map(name => {
      const card: Card = {
        id: generateId(),
        lotId,
        player: name,
        year: lot.defaultYear,
        setName: lot.defaultSet,
        sport: lot.defaultSport,
        condition: lot.defaultCondition,
        photoUrl: null,
        estimatedValue: 0,
        nostalgiaScore: computeNostalgiaScore(name, lot.defaultYear, lot.defaultSport),
        visualScore: computeVisualScore(lot.defaultCondition),
        anchorRating: 0,
        status: "available",
        createdAt: new Date().toISOString(),
      }
      card.anchorRating = Math.round((card.nostalgiaScore * 0.6 + card.visualScore * 0.25 + Math.min(card.estimatedValue * 10, 100) * 0.15))
      return card
    })
    setCards(prev => [...newCards, ...prev])
    return newCards.length
  }, [lots])

  const updateCard = useCallback((id: string, data: Partial<Card>) => {
    setCards(prev => prev.map(c => c.id === id ? { ...c, ...data } : c))
  }, [])

  const deleteCard = useCallback((id: string) => {
    setCards(prev => prev.filter(c => c.id !== id))
    setPackCards(prev => prev.filter(pc => pc.cardId !== id))
  }, [])

  const getCardsWithLot = useCallback((): CardWithLot[] => {
    return cards.map(card => {
      const lot = lots.find(l => l.id === card.lotId)!
      return {
        ...card,
        lot,
        costBasis: lot ? lot.totalCost / lot.cardCount : 0,
      }
    }).filter(c => c.lot)
  }, [cards, lots])

  const getAvailableCards = useCallback((sport?: Sport | "mixed"): CardWithLot[] => {
    return getCardsWithLot().filter(c => {
      if (c.status !== "available") return false
      if (sport && sport !== "mixed" && c.sport !== sport) return false
      return true
    })
  }, [getCardsWithLot])

  // --- Templates ---
  const addTemplate = useCallback((data: Omit<PackTemplate, "id" | "createdAt">) => {
    const template: PackTemplate = { ...data, id: generateId(), createdAt: new Date().toISOString() }
    setTemplates(prev => [template, ...prev])
    return template
  }, [])

  const updateTemplate = useCallback((id: string, data: Partial<PackTemplate>) => {
    setTemplates(prev => prev.map(t => t.id === id ? { ...t, ...data } : t))
  }, [])

  const deleteTemplate = useCallback((id: string) => {
    setTemplates(prev => prev.filter(t => t.id !== id))
  }, [])

  // --- Packs ---
  const addPack = useCallback((data: Omit<Pack, "id" | "createdAt" | "qrCode">) => {
    const pack: Pack = { ...data, id: generateId(), qrCode: null, createdAt: new Date().toISOString() }
    setPacks(prev => [pack, ...prev])
    return pack
  }, [])

  const updatePack = useCallback((id: string, data: Partial<Pack>) => {
    setPacks(prev => prev.map(p => p.id === id ? { ...p, ...data } : p))
  }, [])

  const deletePack = useCallback((id: string) => {
    // Release cards back to available
    const cardsInPack = packCards.filter(pc => pc.packId === id).map(pc => pc.cardId)
    setCards(prev => prev.map(c => cardsInPack.includes(c.id) ? { ...c, status: "available" as const } : c))
    setPacks(prev => prev.filter(p => p.id !== id))
    setPackCards(prev => prev.filter(pc => pc.packId !== id))
  }, [packCards])

  const addCardToPack = useCallback((packId: string, cardId: string, slotType: SlotType) => {
    const pc: PackCard = { id: generateId(), packId, cardId, slotType }
    setPackCards(prev => [...prev, pc])
    setCards(prev => prev.map(c => c.id === cardId ? { ...c, status: "allocated" as const } : c))
    return pc
  }, [])

  const removeCardFromPack = useCallback((packCardId: string) => {
    const pc = packCards.find(p => p.id === packCardId)
    if (pc) {
      setCards(prev => prev.map(c => c.id === pc.cardId ? { ...c, status: "available" as const } : c))
    }
    setPackCards(prev => prev.filter(p => p.id !== packCardId))
  }, [packCards])

  const getPackWithDetails = useCallback((packId: string): PackWithDetails | null => {
    const pack = packs.find(p => p.id === packId)
    if (!pack) return null
    const template = templates.find(t => t.id === pack.templateId)
    if (!template) return null
    const pcs = packCards.filter(pc => pc.packId === packId).map(pc => {
      const card = cards.find(c => c.id === pc.cardId)!
      return { ...pc, card }
    }).filter(pc => pc.card)
    const totalCardCost = pcs.reduce((sum, pc) => {
      const lot = lots.find(l => l.id === pc.card.lotId)
      return sum + (lot ? lot.totalCost / lot.cardCount : 0)
    }, 0)
    const totalCost = totalCardCost + pack.packagingCost + pack.shippingCost
    const margin = pack.sellPrice - totalCost
    const marginPercent = pack.sellPrice > 0 ? (margin / pack.sellPrice) * 100 : 0
    return { ...pack, template, cards: pcs, totalCardCost, totalCost, margin, marginPercent }
  }, [packs, templates, packCards, cards, lots])

  const getAllPacksWithDetails = useCallback((): PackWithDetails[] => {
    return packs.map(p => getPackWithDetails(p.id)).filter(Boolean) as PackWithDetails[]
  }, [packs, getPackWithDetails])

  // --- AI Pack Suggestions ---
  const suggestCardsForPack = useCallback((templateId: string): Map<SlotType, CardWithLot[]> => {
    const template = templates.find(t => t.id === templateId)
    if (!template) return new Map()

    const available = getAvailableCards(template.sport)
    const suggestions = new Map<SlotType, CardWithLot[]>()

    for (const slot of template.slotDefinitions) {
      let candidates: CardWithLot[] = []
      switch (slot.type) {
        case "anchor":
          candidates = available
            .filter(c => c.anchorRating >= 60)
            .sort((a, b) => b.anchorRating - a.anchorRating)
          break
        case "semi_notable":
          candidates = available
            .filter(c => c.anchorRating >= 30 && c.anchorRating < 70)
            .sort((a, b) => b.nostalgiaScore - a.nostalgiaScore)
          break
        case "rookie":
          candidates = available
            .filter(c => c.setName.toLowerCase().includes("rookie") || c.setName.toLowerCase().includes("rc") || c.year <= 1990)
            .sort((a, b) => b.nostalgiaScore - a.nostalgiaScore)
          break
        case "insert":
          candidates = available
            .filter(c => c.setName.toLowerCase().includes("insert") || c.setName.toLowerCase().includes("parallel") || c.setName.toLowerCase().includes("gold") || c.setName.toLowerCase().includes("chrome"))
            .sort((a, b) => b.visualScore - a.visualScore)
          break
        case "common":
        default:
          candidates = available
            .filter(c => c.anchorRating < 40)
            .sort((a, b) => b.nostalgiaScore - a.nostalgiaScore)
          break
      }
      suggestions.set(slot.type, candidates.slice(0, Math.max(slot.count * 3, 10)))
    }
    return suggestions
  }, [templates, getAvailableCards])

  // --- Dashboard Stats ---
  const getStats = useCallback(() => {
    const allPacks = getAllPacksWithDetails()
    const soldPacks = allPacks.filter(p => p.status === "sold")
    const totalRevenue = soldPacks.reduce((s, p) => s + p.sellPrice, 0)
    const totalCosts = soldPacks.reduce((s, p) => s + p.totalCost, 0)
    const totalProfit = totalRevenue - totalCosts
    const avgMargin = soldPacks.length > 0 ? soldPacks.reduce((s, p) => s + p.marginPercent, 0) / soldPacks.length : 0
    const totalInventoryCards = cards.filter(c => c.status === "available").length
    const totalAllocatedCards = cards.filter(c => c.status === "allocated").length
    const totalInventoryCost = lots.reduce((s, l) => s + l.totalCost, 0)

    return {
      totalRevenue,
      totalCosts,
      totalProfit,
      avgMargin,
      soldPackCount: soldPacks.length,
      draftPackCount: allPacks.filter(p => p.status === "draft").length,
      listedPackCount: allPacks.filter(p => p.status === "listed").length,
      totalInventoryCards,
      totalAllocatedCards,
      totalInventoryCost,
      totalLots: lots.length,
      packsByChannel: {
        ebay: soldPacks.filter(p => p.channel === "ebay").length,
        facebook: soldPacks.filter(p => p.channel === "facebook").length,
        local: soldPacks.filter(p => p.channel === "local").length,
        other: soldPacks.filter(p => p.channel === "other").length,
      },
    }
  }, [getAllPacksWithDetails, cards, lots])

  return {
    loaded,
    lots, addLot, updateLot, deleteLot,
    cards, addCard, quickAddCard, batchAddCards, updateCard, deleteCard, getCardsWithLot, getAvailableCards,
    templates, addTemplate, updateTemplate, deleteTemplate,
    packs, addPack, updatePack, deletePack,
    packCards, addCardToPack, removeCardFromPack,
    getPackWithDetails, getAllPacksWithDetails,
    suggestCardsForPack,
    storefront, setStorefront,
    getStats,
  }
}

// --- Nostalgia Score Engine ---
const HALL_OF_FAMERS: Record<string, number> = {
  "ken griffey jr": 95, "nolan ryan": 93, "cal ripken jr": 94, "cal ripken": 94,
  "mike schmidt": 88, "george brett": 87, "tony gwynn": 86, "ryne sandberg": 82,
  "wade boggs": 80, "ozzie smith": 83, "dave winfield": 78, "robin yount": 79,
  "don mattingly": 90, "roger clemens": 85, "rickey henderson": 84, "kirby puckett": 86,
  "jose canseco": 82, "mark mcgwire": 88, "barry bonds": 90, "frank thomas": 87,
  "bo jackson": 92, "deion sanders": 88, "darryl strawberry": 80, "dwight gooden": 81,
  "will clark": 78, "orel hershiser": 75, "jack morris": 72,
  // Basketball
  "michael jordan": 99, "magic johnson": 95, "larry bird": 95, "charles barkley": 88,
  "patrick ewing": 85, "hakeem olajuwon": 86, "karl malone": 82, "john stockton": 80,
  "scottie pippen": 84, "isiah thomas": 82, "david robinson": 83, "dominique wilkins": 80,
  "shaquille oneal": 90, "shaquille o'neal": 90, "reggie miller": 79,
  // Football
  "joe montana": 96, "jerry rice": 95, "dan marino": 93, "john elway": 92,
  "walter payton": 94, "lawrence taylor": 90, "barry sanders": 93, "emmitt smith": 88,
  "troy aikman": 85, "steve young": 84,
  "brett favre": 90, "jim kelly": 78, "warren moon": 77, "randall cunningham": 80,
  "bruce smith": 76, "reggie white": 82, "mike singletary": 78, "ronnie lott": 80,
}

function computeNostalgiaScore(player: string, year: number, sport: Sport): number {
  const normalized = player.toLowerCase().trim()
  let base = HALL_OF_FAMERS[normalized] || 0

  if (base === 0) {
    // Unknown player — give a base score based on era
    if (year >= 1970 && year <= 1979) base = 35
    else if (year >= 1980 && year <= 1989) base = 30
    else if (year >= 1990 && year <= 1999) base = 25
    else base = 15
  }

  // Era bonus: 70s-80s cards get a nostalgia bump
  if (year >= 1970 && year <= 1985) base = Math.min(100, base + 8)
  else if (year >= 1986 && year <= 1993) base = Math.min(100, base + 4)

  return Math.min(100, Math.max(0, base))
}

function computeVisualScore(condition: Card["condition"]): number {
  const scores: Record<Card["condition"], number> = {
    mint: 95,
    near_mint: 85,
    excellent: 72,
    very_good: 58,
    good: 45,
    fair: 30,
    poor: 15,
  }
  return scores[condition] || 50
}
