"use client"

import { useState } from "react"
import { Plus, X, Trash2, Check, ChevronDown, ChevronUp, Sparkles, DollarSign, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScoreRing } from "@/components/score-ring"
import { formatCurrency } from "@/lib/utils"
import type {
  PackTemplate, Pack, PackCard, Card as CardType, Lot,
  SlotDefinition, SlotType, PackStatus, SellChannel, CardWithLot, PackWithDetails
} from "@/lib/types"

const SLOT_TYPE_OPTIONS = [
  { value: "anchor", label: "Star / Anchor" },
  { value: "semi_notable", label: "Semi-Notable" },
  { value: "common", label: "Common" },
  { value: "rookie", label: "Rookie" },
  { value: "insert", label: "Insert / Parallel" },
]

const SPORT_OPTIONS = [
  { value: "mixed", label: "Mixed Sports" },
  { value: "baseball", label: "Baseball" },
  { value: "football", label: "Football" },
  { value: "basketball", label: "Basketball" },
]

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "assembled", label: "Assembled" },
  { value: "listed", label: "Listed" },
  { value: "sold", label: "Sold" },
]

const CHANNEL_OPTIONS = [
  { value: "ebay", label: "eBay" },
  { value: "facebook", label: "Facebook" },
  { value: "local", label: "Local / Show" },
  { value: "other", label: "Other" },
]

interface PacksTabProps {
  templates: PackTemplate[]
  addTemplate: (data: Omit<PackTemplate, "id" | "createdAt">) => PackTemplate
  deleteTemplate: (id: string) => void
  packs: Pack[]
  addPack: (data: Omit<Pack, "id" | "createdAt" | "qrCode">) => Pack
  updatePack: (id: string, data: Partial<Pack>) => void
  deletePack: (id: string) => void
  addCardToPack: (packId: string, cardId: string, slotType: SlotType) => PackCard
  removeCardFromPack: (packCardId: string) => void
  getPackWithDetails: (packId: string) => PackWithDetails | null
  getAllPacksWithDetails: () => PackWithDetails[]
  suggestCardsForPack: (templateId: string) => Map<SlotType, CardWithLot[]>
  getAvailableCards: (sport?: "mixed" | "baseball" | "football" | "basketball") => CardWithLot[]
}

export function PacksTab({
  templates, addTemplate, deleteTemplate,
  packs, addPack, updatePack, deletePack,
  addCardToPack, removeCardFromPack,
  getPackWithDetails, getAllPacksWithDetails,
  suggestCardsForPack, getAvailableCards,
}: PacksTabProps) {
  const [view, setView] = useState<"packs" | "templates">("packs")
  const [showNewTemplate, setShowNewTemplate] = useState(false)
  const [showNewPack, setShowNewPack] = useState(false)
  const [expandedPack, setExpandedPack] = useState<string | null>(null)
  const [showSuggestions, setShowSuggestions] = useState<string | null>(null)
  const [activeSlotType, setActiveSlotType] = useState<SlotType>("anchor")

  // Template form
  const [tName, setTName] = useState("")
  const [tDesc, setTDesc] = useState("")
  const [tSport, setTSport] = useState<"mixed" | "baseball" | "football" | "basketball">("baseball")
  const [tEra, setTEra] = useState("80s-90s")
  const [tPrice, setTPrice] = useState("12")
  const [tPkgCost, setTPkgCost] = useState("1.50")
  const [tSlots, setTSlots] = useState<SlotDefinition[]>([
    { type: "anchor", label: "Star Card", count: 1 },
    { type: "semi_notable", label: "Semi-Notable", count: 3 },
    { type: "common", label: "Common", count: 6 },
    { type: "rookie", label: "Rookie", count: 1 },
    { type: "insert", label: "Insert/Oddball", count: 1 },
  ])

  // Pack form
  const [pTemplateId, setPTemplateId] = useState("")
  const [pSellPrice, setPSellPrice] = useState("")
  const [pShipping, setPShipping] = useState("1.00")

  const handleAddTemplate = () => {
    if (!tName) return
    addTemplate({
      name: tName, description: tDesc, sport: tSport, era: tEra,
      slotDefinitions: tSlots, targetPrice: parseFloat(tPrice) || 12,
      packagingCost: parseFloat(tPkgCost) || 1.5,
    })
    setTName("")
    setTDesc("")
    setShowNewTemplate(false)
  }

  const handleAddPack = () => {
    if (!pTemplateId) return
    const tmpl = templates.find(t => t.id === pTemplateId)
    if (!tmpl) return
    addPack({
      templateId: pTemplateId,
      status: "draft",
      sellPrice: parseFloat(pSellPrice) || tmpl.targetPrice,
      channel: null,
      soldDate: null,
      packagingCost: tmpl.packagingCost,
      shippingCost: parseFloat(pShipping) || 1,
      buyerName: null,
    })
    setShowNewPack(false)
  }

  const updateSlotCount = (idx: number, delta: number) => {
    setTSlots(prev => prev.map((s, i) => i === idx ? { ...s, count: Math.max(0, s.count + delta) } : s))
  }

  const allPacks = getAllPacksWithDetails()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Pack Builder</h1>
        <div className="flex gap-1">
          <Button size="sm" variant={view === "packs" ? "default" : "outline"} onClick={() => setView("packs")}>Packs</Button>
          <Button size="sm" variant={view === "templates" ? "default" : "outline"} onClick={() => setView("templates")}>Templates</Button>
        </div>
      </div>

      {/* TEMPLATES VIEW */}
      {view === "templates" && (
        <div className="space-y-3">
          <Button size="sm" className="w-full" onClick={() => setShowNewTemplate(true)}>
            <Plus className="mr-1 h-4 w-4" /> New Template
          </Button>

          {showNewTemplate && (
            <Card className="border-primary/50">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">New Pack Template</CardTitle>
                  <Button variant="ghost" size="icon" onClick={() => setShowNewTemplate(false)}><X className="h-4 w-4" /></Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Input placeholder="Template name (e.g., 80s Baseball Nostalgia)" value={tName} onChange={e => setTName(e.target.value)} />
                <Input placeholder="Description" value={tDesc} onChange={e => setTDesc(e.target.value)} />
                <div className="grid grid-cols-2 gap-2">
                  <Select options={SPORT_OPTIONS} value={tSport} onChange={e => setTSport(e.target.value as any)} />
                  <Input placeholder="Era (e.g., 80s-90s)" value={tEra} onChange={e => setTEra(e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input type="number" placeholder="Target price $" value={tPrice} onChange={e => setTPrice(e.target.value)} step="0.5" />
                  <Input type="number" placeholder="Packaging cost $" value={tPkgCost} onChange={e => setTPkgCost(e.target.value)} step="0.25" />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Pack Slots</p>
                  {tSlots.map((slot, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm">
                      <span className="flex-1 capitalize">{slot.type.replace("_", " ")}</span>
                      <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => updateSlotCount(idx, -1)}>-</Button>
                      <span className="w-6 text-center font-bold">{slot.count}</span>
                      <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => updateSlotCount(idx, 1)}>+</Button>
                    </div>
                  ))}
                  <p className="text-xs text-muted-foreground">Total: {tSlots.reduce((s, sl) => s + sl.count, 0)} cards per pack</p>
                </div>
                <Button className="w-full" onClick={handleAddTemplate}>Save Template</Button>
              </CardContent>
            </Card>
          )}

          {templates.map(tmpl => (
            <Card key={tmpl.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">{tmpl.name}</CardTitle>
                    <p className="text-xs text-muted-foreground">{tmpl.sport} &middot; {tmpl.era} &middot; {tmpl.slotDefinitions.reduce((s, sl) => s + sl.count, 0)} cards</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge>{formatCurrency(tmpl.targetPrice)}</Badge>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteTemplate(tmpl.id)}><Trash2 className="h-3 w-3" /></Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {tmpl.slotDefinitions.filter(s => s.count > 0).map((s, i) => (
                    <Badge key={i} variant="outline" className="text-xs capitalize">{s.count}x {s.type.replace("_", " ")}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* PACKS VIEW */}
      {view === "packs" && (
        <div className="space-y-3">
          <Button size="sm" className="w-full" onClick={() => setShowNewPack(true)} disabled={templates.length === 0}>
            <Plus className="mr-1 h-4 w-4" /> {templates.length === 0 ? "Create a template first" : "New Pack"}
          </Button>

          {showNewPack && (
            <Card className="border-primary/50">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">New Pack</CardTitle>
                  <Button variant="ghost" size="icon" onClick={() => setShowNewPack(false)}><X className="h-4 w-4" /></Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Select
                  options={templates.map(t => ({ value: t.id, label: t.name }))}
                  value={pTemplateId}
                  onChange={e => {
                    setPTemplateId(e.target.value)
                    const t = templates.find(x => x.id === e.target.value)
                    if (t) setPSellPrice(String(t.targetPrice))
                  }}
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input type="number" placeholder="Sell price $" value={pSellPrice} onChange={e => setPSellPrice(e.target.value)} step="0.5" />
                  <Input type="number" placeholder="Shipping $" value={pShipping} onChange={e => setPShipping(e.target.value)} step="0.25" />
                </div>
                <Button className="w-full" onClick={handleAddPack}>Create Pack</Button>
              </CardContent>
            </Card>
          )}

          {allPacks.length === 0 && !showNewPack && (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                <Sparkles className="h-10 w-10 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">No packs yet. Create a template, then build your first pack.</p>
              </CardContent>
            </Card>
          )}

          {allPacks.map(pack => {
            const isExpanded = expandedPack === pack.id
            const totalSlots = pack.template.slotDefinitions.reduce((s, sl) => s + sl.count, 0)
            const filledSlots = pack.cards.length
            const suggestions = showSuggestions === pack.id ? suggestCardsForPack(pack.templateId) : null

            return (
              <Card key={pack.id} className={pack.status === "sold" ? "opacity-60" : ""}>
                <CardHeader className="pb-2">
                  <button className="flex items-start justify-between text-left w-full" onClick={() => setExpandedPack(isExpanded ? null : pack.id)}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-base truncate">{pack.template.name}</CardTitle>
                        <Badge variant={pack.status === "sold" ? "success" : pack.status === "listed" ? "default" : "secondary"} className="text-[10px]">
                          {pack.status}
                        </Badge>
                      </div>
                      <div className="flex gap-3 mt-1 text-sm">
                        <span className="text-muted-foreground">{filledSlots}/{totalSlots} cards</span>
                        <span className="font-medium">{formatCurrency(pack.sellPrice)}</span>
                        <span className={pack.margin >= 0 ? "text-emerald-600 font-medium" : "text-red-500 font-medium"}>
                          {pack.margin >= 0 ? "+" : ""}{formatCurrency(pack.margin)} ({pack.marginPercent.toFixed(0)}%)
                        </span>
                      </div>
                    </div>
                    {isExpanded ? <ChevronUp className="h-5 w-5 shrink-0 text-muted-foreground" /> : <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground" />}
                  </button>
                </CardHeader>

                {isExpanded && (
                  <CardContent className="space-y-3">
                    {/* P&L Summary */}
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-lg bg-muted/50 p-2">
                        <DollarSign className="h-4 w-4 mx-auto text-muted-foreground" />
                        <p className="text-xs text-muted-foreground mt-0.5">Card Cost</p>
                        <p className="text-sm font-bold">{formatCurrency(pack.totalCardCost)}</p>
                      </div>
                      <div className="rounded-lg bg-muted/50 p-2">
                        <DollarSign className="h-4 w-4 mx-auto text-muted-foreground" />
                        <p className="text-xs text-muted-foreground mt-0.5">Total Cost</p>
                        <p className="text-sm font-bold">{formatCurrency(pack.totalCost)}</p>
                      </div>
                      <div className="rounded-lg bg-muted/50 p-2">
                        <TrendingUp className="h-4 w-4 mx-auto text-emerald-500" />
                        <p className="text-xs text-muted-foreground mt-0.5">Margin</p>
                        <p className={`text-sm font-bold ${pack.margin >= 0 ? "text-emerald-600" : "text-red-500"}`}>{formatCurrency(pack.margin)}</p>
                      </div>
                    </div>

                    {/* Status + Channel */}
                    <div className="grid grid-cols-2 gap-2">
                      <Select options={STATUS_OPTIONS} value={pack.status} onChange={e => updatePack(pack.id, { status: e.target.value as PackStatus })} />
                      <Select options={CHANNEL_OPTIONS} value={pack.channel || ""} onChange={e => updatePack(pack.id, { channel: e.target.value as SellChannel })} />
                    </div>

                    {/* Cards in pack */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-medium">Cards in Pack</p>
                        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setShowSuggestions(showSuggestions === pack.id ? null : pack.id)}>
                          <Sparkles className="mr-1 h-3 w-3" /> AI Suggest
                        </Button>
                      </div>
                      {pack.cards.map(pc => (
                        <div key={pc.id} className="flex items-center gap-2 rounded border p-1.5 text-sm">
                          <Badge variant="outline" className="text-[9px] capitalize shrink-0">{pc.slotType.replace("_", " ")}</Badge>
                          <span className="flex-1 truncate font-medium">{pc.card.player}</span>
                          <span className="text-xs text-muted-foreground">{pc.card.year}</span>
                          <ScoreRing score={pc.card.nostalgiaScore} size={26} />
                          <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => removeCardFromPack(pc.id)}>
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    {/* AI Suggestions */}
                    {suggestions && (
                      <div className="space-y-2 rounded-lg border border-primary/30 bg-primary/5 p-3">
                        <p className="text-xs font-semibold text-primary flex items-center gap-1">
                          <Sparkles className="h-3 w-3" /> AI Suggestions
                        </p>
                        <div className="flex flex-wrap gap-1 mb-2">
                          {pack.template.slotDefinitions.filter(s => s.count > 0).map(s => (
                            <Button key={s.type} size="sm" variant={activeSlotType === s.type ? "default" : "outline"} className="h-6 text-[10px] capitalize" onClick={() => setActiveSlotType(s.type)}>
                              {s.type.replace("_", " ")}
                            </Button>
                          ))}
                        </div>
                        <div className="space-y-1 max-h-48 overflow-y-auto">
                          {(suggestions.get(activeSlotType) || []).map(card => (
                            <div key={card.id} className="flex items-center gap-2 rounded border bg-background p-1.5 text-sm">
                              <div className="flex-1 min-w-0">
                                <span className="font-medium truncate block">{card.player}</span>
                                <span className="text-[10px] text-muted-foreground">{card.year} {card.setName}</span>
                              </div>
                              <ScoreRing score={card.nostalgiaScore} size={26} />
                              <ScoreRing score={card.anchorRating} size={26} />
                              <Button size="icon" className="h-6 w-6 shrink-0" onClick={() => addCardToPack(pack.id, card.id, activeSlotType)}>
                                <Check className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                          {(suggestions.get(activeSlotType) || []).length === 0 && (
                            <p className="text-xs text-muted-foreground text-center py-2">No matching cards in inventory for this slot.</p>
                          )}
                        </div>
                      </div>
                    )}

                    <Button variant="destructive" size="sm" className="w-full" onClick={() => deletePack(pack.id)}>
                      <Trash2 className="mr-1 h-3 w-3" /> Delete Pack
                    </Button>
                  </CardContent>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
