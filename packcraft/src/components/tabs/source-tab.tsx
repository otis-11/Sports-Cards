"use client"

import { useState } from "react"
import { Calculator, TrendingUp, AlertCircle, Search, DollarSign } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils"

export function SourceTab() {
  const [lotPrice, setLotPrice] = useState("")
  const [lotCardCount, setLotCardCount] = useState("")
  const [usablePercent, setUsablePercent] = useState("60")
  const [avgPackSize, setAvgPackSize] = useState("12")
  const [avgSellPrice, setAvgSellPrice] = useState("12")
  const [packagingPerPack, setPackagingPerPack] = useState("1.50")
  const [shippingPerPack, setShippingPerPack] = useState("1.00")
  const [ebayFeePercent] = useState("13.25")

  const price = parseFloat(lotPrice) || 0
  const count = parseInt(lotCardCount) || 0
  const usable = (parseInt(usablePercent) || 60) / 100
  const packSize = parseInt(avgPackSize) || 12
  const sellPrice = parseFloat(avgSellPrice) || 12
  const pkgCost = parseFloat(packagingPerPack) || 1.5
  const shipCost = parseFloat(shippingPerPack) || 1
  const feeRate = parseFloat(ebayFeePercent) / 100

  const usableCards = Math.floor(count * usable)
  const possiblePacks = Math.floor(usableCards / packSize)
  const costPerCard = count > 0 ? price / count : 0
  const costPerUsableCard = usableCards > 0 ? price / usableCards : 0
  const cardCostPerPack = costPerUsableCard * packSize
  const totalCostPerPack = cardCostPerPack + pkgCost + shipCost
  const ebayFee = sellPrice * feeRate
  const netRevPerPack = sellPrice - ebayFee
  const profitPerPack = netRevPerPack - totalCostPerPack
  const totalRevenue = possiblePacks * netRevPerPack
  const totalProfit = possiblePacks * profitPerPack
  const roi = price > 0 ? (totalProfit / price) * 100 : 0
  const marginPercent = sellPrice > 0 ? (profitPerPack / sellPrice) * 100 : 0

  const verdict = roi > 100 ? "BUY" : roi > 50 ? "MAYBE" : roi > 0 ? "THIN" : "PASS"
  const verdictColor = verdict === "BUY" ? "text-emerald-600 bg-emerald-50 border-emerald-200" : verdict === "MAYBE" ? "text-amber-600 bg-amber-50 border-amber-200" : verdict === "THIN" ? "text-orange-600 bg-orange-50 border-orange-200" : "text-red-600 bg-red-50 border-red-200"

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">Source Finder</h1>
        <p className="text-sm text-muted-foreground">
          Calculate if a bulk lot is worth buying
        </p>
      </div>

      {/* Should I Buy Calculator */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Calculator className="h-4 w-4" /> Should I Buy This Lot?
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-muted-foreground font-medium">Asking Price</label>
              <Input type="number" placeholder="$" value={lotPrice} onChange={e => setLotPrice(e.target.value)} step="1" />
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground font-medium">Estimated Cards</label>
              <Input type="number" placeholder="#" value={lotCardCount} onChange={e => setLotCardCount(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-muted-foreground font-medium">Usable % (pack-worthy)</label>
              <Input type="number" placeholder="60" value={usablePercent} onChange={e => setUsablePercent(e.target.value)} />
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground font-medium">Cards per Pack</label>
              <Input type="number" placeholder="12" value={avgPackSize} onChange={e => setAvgPackSize(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] text-muted-foreground font-medium">Sell Price/Pack</label>
              <Input type="number" placeholder="$12" value={avgSellPrice} onChange={e => setAvgSellPrice(e.target.value)} step="0.5" />
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground font-medium">Packaging</label>
              <Input type="number" placeholder="$1.50" value={packagingPerPack} onChange={e => setPackagingPerPack(e.target.value)} step="0.25" />
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground font-medium">Shipping</label>
              <Input type="number" placeholder="$1.00" value={shippingPerPack} onChange={e => setShippingPerPack(e.target.value)} step="0.25" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {price > 0 && count > 0 && (
        <>
          {/* Verdict */}
          <div className={`rounded-lg border-2 p-4 text-center ${verdictColor}`}>
            <p className="text-3xl font-black">{verdict}</p>
            <p className="text-sm font-medium mt-1">
              {verdict === "BUY" && "Strong deal. Buy it."}
              {verdict === "MAYBE" && "Decent margin. Negotiate lower if you can."}
              {verdict === "THIN" && "Thin margins. Only buy if you can get it cheaper."}
              {verdict === "PASS" && "Not profitable at this price. Walk away."}
            </p>
          </div>

          {/* Breakdown */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4" /> Deal Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="grid grid-cols-2 gap-y-1.5">
                <span className="text-muted-foreground">Cost per card (all)</span>
                <span className="text-right font-medium">{formatCurrency(costPerCard)}</span>

                <span className="text-muted-foreground">Cost per usable card</span>
                <span className="text-right font-medium">{formatCurrency(costPerUsableCard)}</span>

                <span className="text-muted-foreground">Usable cards</span>
                <span className="text-right font-medium">{usableCards} of {count}</span>

                <span className="text-muted-foreground">Possible packs</span>
                <span className="text-right font-bold text-lg">{possiblePacks}</span>

                <div className="col-span-2 border-t my-1" />

                <span className="text-muted-foreground">Card cost per pack</span>
                <span className="text-right">{formatCurrency(cardCostPerPack)}</span>

                <span className="text-muted-foreground">+ Packaging + Shipping</span>
                <span className="text-right">{formatCurrency(pkgCost + shipCost)}</span>

                <span className="text-muted-foreground">Total cost per pack</span>
                <span className="text-right font-medium">{formatCurrency(totalCostPerPack)}</span>

                <span className="text-muted-foreground">eBay fee ({ebayFeePercent}%)</span>
                <span className="text-right">{formatCurrency(ebayFee)}</span>

                <span className="text-muted-foreground">Net revenue per pack</span>
                <span className="text-right">{formatCurrency(netRevPerPack)}</span>

                <div className="col-span-2 border-t my-1" />

                <span className="font-semibold">Profit per pack</span>
                <span className={`text-right font-bold ${profitPerPack >= 0 ? "text-emerald-600" : "text-red-500"}`}>
                  {formatCurrency(profitPerPack)}
                </span>

                <span className="font-semibold">Margin</span>
                <span className={`text-right font-bold ${marginPercent >= 0 ? "text-emerald-600" : "text-red-500"}`}>
                  {marginPercent.toFixed(1)}%
                </span>

                <div className="col-span-2 border-t my-1" />

                <span className="font-semibold">Total investment</span>
                <span className="text-right font-medium">{formatCurrency(price)}</span>

                <span className="font-semibold">Total revenue</span>
                <span className="text-right font-medium">{formatCurrency(totalRevenue)}</span>

                <span className="font-semibold text-lg">Total profit</span>
                <span className={`text-right font-black text-lg ${totalProfit >= 0 ? "text-emerald-600" : "text-red-500"}`}>
                  {formatCurrency(totalProfit)}
                </span>

                <span className="font-semibold">ROI</span>
                <span className={`text-right font-bold ${roi >= 0 ? "text-emerald-600" : "text-red-500"}`}>
                  {roi.toFixed(0)}%
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Max Bid Suggestion */}
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <DollarSign className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">Max bid for 50%+ margin:</p>
                  <p className="text-xl font-black text-primary">
                    {formatCurrency(Math.max(0, possiblePacks * (netRevPerPack - pkgCost - shipCost) * 0.5))}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Offer this or lower to guarantee strong margins
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Tips */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <AlertCircle className="h-4 w-4" /> Sourcing Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground space-y-1.5">
          <p><strong>eBay lots:</strong> Search &quot;baseball cards lot 80s 90s&quot; &mdash; filter by auction, ending soonest. Many lots sell under $0.05/card.</p>
          <p><strong>Estate sales:</strong> Check EstateSales.net and Facebook Marketplace for &quot;sports cards&quot; &mdash; best deals are from non-collectors who inherited collections.</p>
          <p><strong>Flea markets:</strong> Offer to buy entire boxes. Dealers at flea markets often want to move volume and will go low.</p>
          <p><strong>Facebook groups:</strong> Watch &quot;Original Junk Era Collectors&quot; and similar groups for people selling bulk collections.</p>
          <p><strong>Target cost:</strong> Aim for under $0.03/card for bulk junk wax. Under $0.10/card for lots with visible stars.</p>
        </CardContent>
      </Card>
    </div>
  )
}
