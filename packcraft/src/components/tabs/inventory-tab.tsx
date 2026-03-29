"use client"

import { useState, useRef, useEffect } from "react"
import { Plus, ChevronDown, ChevronUp, Trash2, X, Zap, List, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScoreRing } from "@/components/score-ring"
import { formatCurrency } from "@/lib/utils"
import type { Lot, Card as CardType, Sport, CardCondition } from "@/lib/types"

const SPORT_OPTIONS = [
  { value: "baseball", label: "Baseball" },
  { value: "football", label: "Football" },
  { value: "basketball", label: "Basketball" },
]

const CONDITION_OPTIONS = [
  { value: "mint", label: "Mint" },
  { value: "near_mint", label: "Near Mint" },
  { value: "excellent", label: "Excellent" },
  { value: "very_good", label: "Very Good" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
  { value: "poor", label: "Poor" },
]

type AddMode = "quick" | "batch" | null

interface InventoryTabProps {
  lots: Lot[]
  cards: CardType[]
  addLot: (data: Omit<Lot, "id" | "createdAt">) => Lot
  deleteLot: (id: string) => void
  addCard: (data: Omit<CardType, "id" | "createdAt" | "nostalgiaScore" | "visualScore" | "anchorRating" | "status">) => CardType
  quickAddCard: (lotId: string, playerName: string) => CardType | null
  batchAddCards: (lotId: string, playerNames: string) => number
  deleteCard: (id: string) => void
}

export function InventoryTab({ lots, cards, addLot, deleteLot, addCard, quickAddCard, batchAddCards, deleteCard }: InventoryTabProps) {
  const [showAddLot, setShowAddLot] = useState(false)
  const [addMode, setAddMode] = useState<AddMode>(null)
  const [activeLot, setActiveLot] = useState<string | null>(null)
  const [expandedLot, setExpandedLot] = useState<string | null>(null)
  const [lastAdded, setLastAdded] = useState<string | null>(null)
  const [batchResult, setBatchResult] = useState<number | null>(null)
  const quickInputRef = useRef<HTMLInputElement>(null)
  const batchInputRef = useRef<HTMLTextAreaElement>(null)

  // Lot form
  const [lotSource, setLotSource] = useState("")
  const [lotCost, setLotCost] = useState("")
  const [lotCount, setLotCount] = useState("")
  const [lotNotes, setLotNotes] = useState("")
  const [lotSport, setLotSport] = useState<Sport>("baseball")
  const [lotYear, setLotYear] = useState("1988")
  const [lotSet, setLotSet] = useState("Topps")
  const [lotCondition, setLotCondition] = useState<CardCondition>("good")

  // Quick-add
  const [quickName, setQuickName] = useState("")

  // Batch-add
  const [batchText, setBatchText] = useState("")

  // Auto-focus quick input
  useEffect(() => {
    if (addMode === "quick" && quickInputRef.current) {
      quickInputRef.current.focus()
    }
    if (addMode === "batch" && batchInputRef.current) {
      batchInputRef.current.focus()
    }
  }, [addMode])

  const handleAddLot = () => {
    if (!lotSource || !lotCost || !lotCount) return
    const lot = addLot({
      source: lotSource,
      datePurchased: new Date().toISOString().split("T")[0],
      totalCost: parseFloat(lotCost),
      cardCount: parseInt(lotCount),
      notes: lotNotes,
      defaultSport: lotSport,
      defaultEra: lotYear + "s",
      defaultYear: parseInt(lotYear) || 1988,
      defaultSet: lotSet,
      defaultCondition: lotCondition,
    })
    setLotSource("")
    setLotCost("")
    setLotCount("")
    setLotNotes("")
    setShowAddLot(false)
    setExpandedLot(lot.id)
    setActiveLot(lot.id)
    setAddMode("quick")
  }

  const handleQuickAdd = (lotId: string) => {
    if (!quickName.trim()) return
    const card = quickAddCard(lotId, quickName)
    if (card) {
      setLastAdded(card.player)
      setTimeout(() => setLastAdded(null), 1500)
    }
    setQuickName("")
    quickInputRef.current?.focus()
  }

  const handleBatchAdd = (lotId: string) => {
    if (!batchText.trim()) return
    const count = batchAddCards(lotId, batchText)
    setBatchResult(count)
    setBatchText("")
    setTimeout(() => setBatchResult(null), 3000)
  }

  const handleQuickKeyDown = (e: React.KeyboardEvent, lotId: string) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleQuickAdd(lotId)
    }
  }

  const getCardsForLot = (lotId: string) => cards.filter((c) => c.lotId === lotId)

  const openAddMode = (lotId: string, mode: AddMode) => {
    setActiveLot(lotId)
    setAddMode(mode)
    setExpandedLot(lotId)
    setBatchResult(null)
    setLastAdded(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Inventory</h1>
          <p className="text-sm text-muted-foreground">
            {lots.length} lots &middot; {cards.length} star cards tracked
          </p>
        </div>
        <Button size="sm" onClick={() => setShowAddLot(true)}>
          <Plus className="mr-1 h-4 w-4" /> Add Lot
        </Button>
      </div>

      {/* Tip banner */}
      {lots.length === 0 && !showAddLot && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-10 text-center">
            <Star className="h-10 w-10 text-muted-foreground mb-2" />
            <p className="text-sm font-medium mb-1">Only log the star cards</p>
            <p className="text-xs text-muted-foreground max-w-xs">
              Add a lot, then just type star player names. Commons are tracked automatically as filler. No need to log all 200 cards — just the ones that make your packs special.
            </p>
          </CardContent>
        </Card>
      )}

      {/* New lot form */}
      {showAddLot && (
        <Card className="border-primary/50">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">New Purchase Lot</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setShowAddLot(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input placeholder="Source (eBay, flea market, etc.)" value={lotSource} onChange={(e) => setLotSource(e.target.value)} />
            <div className="grid grid-cols-2 gap-2">
              <Input type="number" placeholder="Total cost ($)" value={lotCost} onChange={(e) => setLotCost(e.target.value)} step="0.01" />
              <Input type="number" placeholder="~# of cards in lot" value={lotCount} onChange={(e) => setLotCount(e.target.value)} />
            </div>

            <div className="rounded-lg bg-muted/40 p-2.5 space-y-2">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Lot defaults — cards inherit these</p>
              <div className="grid grid-cols-2 gap-2">
                <Select options={SPORT_OPTIONS} value={lotSport} onChange={(e) => setLotSport(e.target.value as Sport)} />
                <Select options={CONDITION_OPTIONS} value={lotCondition} onChange={(e) => setLotCondition(e.target.value as CardCondition)} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input type="number" placeholder="Avg year (e.g. 1988)" value={lotYear} onChange={(e) => setLotYear(e.target.value)} />
                <Input placeholder="Default set (Topps, etc.)" value={lotSet} onChange={(e) => setLotSet(e.target.value)} />
              </div>
            </div>

            <Input placeholder="Notes (optional)" value={lotNotes} onChange={(e) => setLotNotes(e.target.value)} />
            <Button className="w-full" onClick={handleAddLot}>
              Save Lot &amp; Start Adding Stars
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Lot cards */}
      {lots.map((lot) => {
        const lotCards = getCardsForLot(lot.id)
        const costPerCard = lot.cardCount > 0 ? lot.totalCost / lot.cardCount : 0
        const isExpanded = expandedLot === lot.id
        const tracked = lotCards.length
        const untracked = Math.max(0, lot.cardCount - tracked)
        const available = lotCards.filter((c) => c.status === "available").length
        const isActiveQuick = activeLot === lot.id && addMode === "quick"
        const isActiveBatch = activeLot === lot.id && addMode === "batch"

        return (
          <Card key={lot.id}>
            <CardHeader className="pb-2">
              <button className="flex items-start justify-between text-left w-full" onClick={() => setExpandedLot(isExpanded ? null : lot.id)}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-base truncate">{lot.source}</CardTitle>
                    <Badge variant="secondary" className="shrink-0 text-[10px]">{lot.defaultSport}</Badge>
                  </div>
                  <div className="flex gap-3 mt-1 text-sm text-muted-foreground">
                    <span>{formatCurrency(lot.totalCost)}</span>
                    <span>{lot.cardCount} cards</span>
                    <span>{formatCurrency(costPerCard)}/ea</span>
                  </div>
                  <div className="flex gap-2 mt-0.5 text-[10px] text-muted-foreground">
                    <span className="text-primary font-medium">{tracked} stars tracked</span>
                    <span>&middot;</span>
                    <span>{untracked} filler</span>
                    <span>&middot;</span>
                    <span>{available} available</span>
                  </div>
                </div>
                {isExpanded ? <ChevronUp className="h-5 w-5 text-muted-foreground shrink-0" /> : <ChevronDown className="h-5 w-5 text-muted-foreground shrink-0" />}
              </button>
            </CardHeader>

            {isExpanded && (
              <CardContent className="space-y-3">
                {/* Action buttons */}
                <div className="flex gap-1.5">
                  <Button
                    size="sm"
                    variant={isActiveQuick ? "default" : "outline"}
                    className="flex-1 h-9"
                    onClick={() => openAddMode(lot.id, isActiveQuick ? null : "quick")}
                  >
                    <Zap className="mr-1 h-3.5 w-3.5" /> Quick Add
                  </Button>
                  <Button
                    size="sm"
                    variant={isActiveBatch ? "default" : "outline"}
                    className="flex-1 h-9"
                    onClick={() => openAddMode(lot.id, isActiveBatch ? null : "batch")}
                  >
                    <List className="mr-1 h-3.5 w-3.5" /> Paste List
                  </Button>
                  <Button size="sm" variant="ghost" className="h-9 text-destructive px-2" onClick={() => deleteLot(lot.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>

                {/* Quick Add Mode */}
                {isActiveQuick && (
                  <div className="rounded-lg border-2 border-primary/40 bg-primary/5 p-3 space-y-2">
                    <p className="text-xs font-semibold text-primary flex items-center gap-1">
                      <Zap className="h-3 w-3" /> Quick Add — type name, hit Enter
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      Auto-fills: {lot.defaultYear} {lot.defaultSet} {lot.defaultSport} ({lot.defaultCondition.replace("_", " ")})
                    </p>
                    <div className="flex gap-2">
                      <Input
                        ref={quickInputRef}
                        placeholder="Player name (e.g. Ken Griffey Jr)"
                        value={quickName}
                        onChange={(e) => setQuickName(e.target.value)}
                        onKeyDown={(e) => handleQuickKeyDown(e, lot.id)}
                        className="flex-1"
                        autoFocus
                      />
                      <Button size="sm" onClick={() => handleQuickAdd(lot.id)}>Add</Button>
                    </div>
                    {lastAdded && (
                      <p className="text-xs text-emerald-600 font-medium animate-pulse">
                        Added {lastAdded}
                      </p>
                    )}
                  </div>
                )}

                {/* Batch Add Mode */}
                {isActiveBatch && (
                  <div className="rounded-lg border-2 border-primary/40 bg-primary/5 p-3 space-y-2">
                    <p className="text-xs font-semibold text-primary flex items-center gap-1">
                      <List className="h-3 w-3" /> Batch Add — one player per line
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      Auto-fills: {lot.defaultYear} {lot.defaultSet} {lot.defaultSport} ({lot.defaultCondition.replace("_", " ")})
                    </p>
                    <textarea
                      ref={batchInputRef}
                      className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      placeholder={"Ken Griffey Jr\nNolan Ryan\nCal Ripken Jr\nDon Mattingly\nBo Jackson"}
                      value={batchText}
                      onChange={(e) => setBatchText(e.target.value)}
                      autoFocus
                    />
                    <div className="flex items-center gap-2">
                      <Button size="sm" className="flex-1" onClick={() => handleBatchAdd(lot.id)}>
                        Add {batchText.split("\n").filter(l => l.trim()).length} Cards
                      </Button>
                    </div>
                    {batchResult !== null && (
                      <p className="text-xs text-emerald-600 font-medium animate-pulse">
                        Added {batchResult} cards!
                      </p>
                    )}
                  </div>
                )}

                {/* Star Cards List */}
                {lotCards.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">
                      Star Cards ({lotCards.length})
                    </p>
                    {lotCards.map((card) => (
                      <div key={card.id} className="flex items-center gap-2 rounded-md border p-2 text-sm">
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">{card.player}</div>
                          <div className="text-[10px] text-muted-foreground">
                            {card.year} {card.setName}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <ScoreRing score={card.nostalgiaScore} size={30} label="Nost" />
                          <ScoreRing score={card.anchorRating} size={30} label="Anchor" />
                        </div>
                        <Badge variant={card.status === "available" ? "success" : card.status === "allocated" ? "warning" : "secondary"} className="shrink-0 text-[10px]">
                          {card.status}
                        </Badge>
                        <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => deleteCard(card.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Filler summary */}
                {untracked > 0 && (
                  <div className="rounded-md bg-muted/40 p-2 text-center">
                    <p className="text-xs text-muted-foreground">
                      + <span className="font-bold">{untracked}</span> untracked filler cards ({formatCurrency(costPerCard)}/ea)
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      These fill common slots in your packs automatically
                    </p>
                  </div>
                )}

                {lot.notes && <p className="text-xs text-muted-foreground italic">{lot.notes}</p>}
              </CardContent>
            )}
          </Card>
        )
      })}
    </div>
  )
}
