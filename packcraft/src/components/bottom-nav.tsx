"use client"

import { Package, Layers, Store, Search, BarChart3 } from "lucide-react"
import { cn } from "@/lib/utils"

type Tab = "inventory" | "packs" | "storefront" | "source" | "dashboard"

const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "inventory", label: "Inventory", icon: Package },
  { id: "packs", label: "Build", icon: Layers },
  { id: "storefront", label: "Store", icon: Store },
  { id: "source", label: "Source", icon: Search },
  { id: "dashboard", label: "Stats", icon: BarChart3 },
]

export function BottomNav({
  active,
  onChange,
}: {
  active: Tab
  onChange: (tab: Tab) => void
}) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex max-w-lg items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = active === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 py-2 text-xs transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className={cn("h-5 w-5", isActive && "stroke-[2.5]")} />
              <span className={cn("font-medium", isActive && "font-semibold")}>
                {tab.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

export type { Tab }
