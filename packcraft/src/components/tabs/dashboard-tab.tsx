"use client"

import { DollarSign, TrendingUp, Package, Layers, Target, Calculator } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils"

interface DashboardStats {
  totalRevenue: number
  totalCosts: number
  totalProfit: number
  avgMargin: number
  soldPackCount: number
  draftPackCount: number
  listedPackCount: number
  totalInventoryCards: number
  totalAllocatedCards: number
  totalInventoryCost: number
  totalLots: number
  packsByChannel: {
    ebay: number
    facebook: number
    local: number
    other: number
  }
}

interface DashboardTabProps {
  getStats: () => DashboardStats
}

export function DashboardTab({ getStats }: DashboardTabProps) {
  const stats = getStats()

  const weeklyTarget = 500
  const weeksToFullTime = stats.totalProfit > 0
    ? Math.ceil(weeklyTarget / (stats.totalProfit / Math.max(1, stats.soldPackCount) * 7))
    : null

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Business intelligence at a glance</p>
      </div>

      {/* Revenue Overview */}
      <div className="grid grid-cols-2 gap-2">
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-emerald-500" />
              <p className="text-[10px] text-muted-foreground">Revenue</p>
            </div>
            <p className="text-xl font-bold mt-1">{formatCurrency(stats.totalRevenue)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-500" />
              <p className="text-[10px] text-muted-foreground">Profit</p>
            </div>
            <p className={`text-xl font-bold mt-1 ${stats.totalProfit >= 0 ? "text-emerald-600" : "text-red-500"}`}>
              {formatCurrency(stats.totalProfit)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-500" />
              <p className="text-[10px] text-muted-foreground">Avg Margin</p>
            </div>
            <p className="text-xl font-bold mt-1">{stats.avgMargin.toFixed(1)}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <p className="text-[10px] text-muted-foreground">Total Costs</p>
            </div>
            <p className="text-xl font-bold mt-1">{formatCurrency(stats.totalCosts)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Pack Stats */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Layers className="h-4 w-4" /> Pack Pipeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-2xl font-bold">{stats.draftPackCount}</p>
              <p className="text-[10px] text-muted-foreground">Drafts</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">{stats.listedPackCount}</p>
              <p className="text-[10px] text-muted-foreground">Listed</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-emerald-600">{stats.soldPackCount}</p>
              <p className="text-[10px] text-muted-foreground">Sold</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Health */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Package className="h-4 w-4" /> Inventory Health
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total Lots</span>
            <span className="font-medium">{stats.totalLots}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Available Cards</span>
            <span className="font-medium">{stats.totalInventoryCards}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Allocated to Packs</span>
            <span className="font-medium">{stats.totalAllocatedCards}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total Inventory Investment</span>
            <span className="font-bold">{formatCurrency(stats.totalInventoryCost)}</span>
          </div>
          {stats.totalInventoryCards > 0 && (
            <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all"
                style={{ width: `${Math.min(100, (stats.totalAllocatedCards / (stats.totalInventoryCards + stats.totalAllocatedCards)) * 100)}%` }}
              />
            </div>
          )}
          {stats.totalInventoryCards > 0 && (
            <p className="text-[10px] text-muted-foreground text-center">
              {((stats.totalAllocatedCards / (stats.totalInventoryCards + stats.totalAllocatedCards)) * 100).toFixed(0)}% of cards allocated to packs
            </p>
          )}
        </CardContent>
      </Card>

      {/* Sales by Channel */}
      {stats.soldPackCount > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="h-4 w-4" /> Sales by Channel
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {Object.entries(stats.packsByChannel)
              .filter(([, count]) => count > 0)
              .sort(([, a], [, b]) => b - a)
              .map(([channel, count]) => (
                <div key={channel} className="flex items-center gap-2">
                  <span className="text-sm capitalize flex-1">{channel}</span>
                  <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${(count / stats.soldPackCount) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium w-6 text-right">{count}</span>
                </div>
              ))}
          </CardContent>
        </Card>
      )}

      {/* Full-Time Calculator */}
      <Card className="bg-primary/5 border-primary/20">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Calculator className="h-4 w-4" /> Full-Time Calculator
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Weekly target</span>
            <span className="font-bold">{formatCurrency(weeklyTarget)}/week</span>
          </div>
          {stats.soldPackCount > 0 ? (
            <>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Avg profit/pack</span>
                <span className="font-medium">{formatCurrency(stats.totalProfit / stats.soldPackCount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Packs needed/week</span>
                <span className="font-bold text-lg">
                  {Math.ceil(weeklyTarget / (stats.totalProfit / stats.soldPackCount))}
                </span>
              </div>
            </>
          ) : (
            <p className="text-xs text-muted-foreground italic">
              Start selling packs to see projections here. Track everything through the app to get accurate business intelligence.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
