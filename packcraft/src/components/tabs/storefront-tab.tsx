"use client"

import { useState } from "react"
import { QrCode, Copy, ExternalLink, Shield, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatCurrency } from "@/lib/utils"
import type { PackWithDetails } from "@/lib/types"

interface StorefrontTabProps {
  getAllPacksWithDetails: () => PackWithDetails[]
}

export function StorefrontTab({ getAllPacksWithDetails }: StorefrontTabProps) {
  const [selectedPack, setSelectedPack] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const allPacks = getAllPacksWithDetails()
  const listedPacks = allPacks.filter(p => p.status === "listed" || p.status === "assembled")
  const soldPacks = allPacks.filter(p => p.status === "sold")

  const generatePackDna = (pack: PackWithDetails) => {
    const slotCounts = new Map<string, number>()
    for (const pc of pack.cards) {
      const label = pc.slotType.replace("_", " ")
      slotCounts.set(label, (slotCounts.get(label) || 0) + 1)
    }

    const sports = new Set(pack.cards.map(pc => pc.card.sport))
    const brands = new Set(pack.cards.map(pc => pc.card.setName))
    const years = pack.cards.map(pc => pc.card.year).sort()
    const era = years.length > 0 ? `${years[0]}-${years[years.length - 1]}` : pack.template.era

    return {
      totalCards: pack.cards.length,
      sport: sports.size > 1 ? "Mixed" : [...sports][0] || pack.template.sport,
      era,
      brands: [...brands].slice(0, 4),
      composition: [...slotCounts.entries()].map(([label, count]) => ({ label, count })),
      totalEstValue: pack.cards.reduce((s, pc) => s + pc.card.estimatedValue, 0),
    }
  }

  const generateListingText = (pack: PackWithDetails) => {
    const dna = generatePackDna(pack)
    const lines = [
      `${pack.template.name} - Custom Wax Pack`,
      ``,
      `Pack Contains ${dna.totalCards} Cards:`,
      ...dna.composition.map(c => `  ${c.count}x ${c.label.charAt(0).toUpperCase() + c.label.slice(1)}`),
      ``,
      `Sport: ${dna.sport}`,
      `Era: ${dna.era}`,
      `Brands: ${dna.brands.join(", ")}`,
      ``,
      `Every pack guaranteed to contain at least one star card!`,
      `Hand-curated from personal collection. No junk filler.`,
      ``,
      `Price: ${formatCurrency(pack.sellPrice)}`,
    ]
    return lines.join("\n")
  }

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const selected = selectedPack ? allPacks.find(p => p.id === selectedPack) : null

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">Trust Storefront</h1>
        <p className="text-sm text-muted-foreground">
          Generate transparent listings with Pack DNA &amp; QR reveal codes
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2">
        <Card>
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold">{listedPacks.length}</p>
            <p className="text-[10px] text-muted-foreground">Active</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold">{soldPacks.length}</p>
            <p className="text-[10px] text-muted-foreground">Sold</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-emerald-600">
              {formatCurrency(soldPacks.reduce((s, p) => s + p.margin, 0))}
            </p>
            <p className="text-[10px] text-muted-foreground">Profit</p>
          </CardContent>
        </Card>
      </div>

      {/* Pack Listing Cards */}
      {listedPacks.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-10 text-center">
            <Shield className="h-10 w-10 text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">
              No packs ready for listing. Build and assemble packs in the Build tab, then come here to generate listings.
            </p>
          </CardContent>
        </Card>
      )}

      {listedPacks.map(pack => {
        const dna = generatePackDna(pack)
        const isSelected = selectedPack === pack.id

        return (
          <Card key={pack.id} className={isSelected ? "ring-2 ring-primary" : ""}>
            <CardHeader className="pb-2">
              <button className="flex items-start justify-between text-left w-full" onClick={() => setSelectedPack(isSelected ? null : pack.id)}>
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-base">{pack.template.name}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {dna.totalCards} cards &middot; {dna.sport} &middot; {dna.era}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge>{formatCurrency(pack.sellPrice)}</Badge>
                  <Eye className="h-4 w-4 text-muted-foreground" />
                </div>
              </button>
            </CardHeader>

            {isSelected && (
              <CardContent className="space-y-3">
                {/* Pack DNA */}
                <div className="rounded-lg bg-muted/50 p-3 space-y-2">
                  <p className="text-xs font-semibold flex items-center gap-1">
                    <Shield className="h-3 w-3 text-primary" /> Pack DNA
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {dna.composition.map((c, i) => (
                      <Badge key={i} variant="outline" className="text-xs capitalize">
                        {c.count}x {c.label}
                      </Badge>
                    ))}
                  </div>
                  <div className="text-xs text-muted-foreground space-y-0.5">
                    <p>Sport: {dna.sport} &middot; Era: {dna.era}</p>
                    <p>Brands: {dna.brands.join(", ")}</p>
                    <p>Est. Card Value: {formatCurrency(dna.totalEstValue)}</p>
                  </div>
                </div>

                {/* QR Reveal Code */}
                <div className="rounded-lg border border-dashed p-3 text-center space-y-2">
                  <QrCode className="h-16 w-16 mx-auto text-muted-foreground/50" />
                  <p className="text-xs text-muted-foreground">
                    QR Reveal Code — buyer scans after opening to see exact card list + values
                  </p>
                  <p className="text-[10px] text-muted-foreground italic">
                    (QR generation available when backend is connected)
                  </p>
                </div>

                {/* Listing Generator */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold">Listing Text</p>
                  <div className="rounded border bg-muted/30 p-2 text-xs font-mono whitespace-pre-line max-h-40 overflow-y-auto">
                    {generateListingText(pack)}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => copyToClipboard(generateListingText(pack), pack.id + "-ebay")}>
                      <Copy className="mr-1 h-3 w-3" />
                      {copiedId === pack.id + "-ebay" ? "Copied!" : "Copy for eBay"}
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => copyToClipboard(generateListingText(pack), pack.id + "-fb")}>
                      <Copy className="mr-1 h-3 w-3" />
                      {copiedId === pack.id + "-fb" ? "Copied!" : "Copy for FB"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        )
      })}
    </div>
  )
}
