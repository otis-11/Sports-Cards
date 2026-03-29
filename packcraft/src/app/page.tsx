"use client"

import { useState } from "react"
import { useStore } from "@/lib/store"
import { BottomNav, type Tab } from "@/components/bottom-nav"
import { InventoryTab } from "@/components/tabs/inventory-tab"
import { PacksTab } from "@/components/tabs/packs-tab"
import { StorefrontTab } from "@/components/tabs/storefront-tab"
import { SourceTab } from "@/components/tabs/source-tab"
import { DashboardTab } from "@/components/tabs/dashboard-tab"

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("inventory")
  const store = useStore()

  if (!store.loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading PackCraft...</p>
        </div>
      </div>
    )
  }

  return (
    <main className="mx-auto max-w-lg min-h-screen pb-nav px-4 pt-4">
      {activeTab === "inventory" && (
        <InventoryTab
          lots={store.lots}
          cards={store.cards}
          addLot={store.addLot}
          deleteLot={store.deleteLot}
          addCard={store.addCard}
          quickAddCard={store.quickAddCard}
          batchAddCards={store.batchAddCards}
          deleteCard={store.deleteCard}
        />
      )}

      {activeTab === "packs" && (
        <PacksTab
          templates={store.templates}
          addTemplate={store.addTemplate}
          deleteTemplate={store.deleteTemplate}
          packs={store.packs}
          addPack={store.addPack}
          updatePack={store.updatePack}
          deletePack={store.deletePack}
          addCardToPack={store.addCardToPack}
          removeCardFromPack={store.removeCardFromPack}
          getPackWithDetails={store.getPackWithDetails}
          getAllPacksWithDetails={store.getAllPacksWithDetails}
          suggestCardsForPack={store.suggestCardsForPack}
          getAvailableCards={store.getAvailableCards}
        />
      )}

      {activeTab === "storefront" && (
        <StorefrontTab
          getAllPacksWithDetails={store.getAllPacksWithDetails}
        />
      )}

      {activeTab === "source" && <SourceTab />}

      {activeTab === "dashboard" && (
        <DashboardTab getStats={store.getStats} />
      )}

      <BottomNav active={activeTab} onChange={setActiveTab} />
    </main>
  )
}
