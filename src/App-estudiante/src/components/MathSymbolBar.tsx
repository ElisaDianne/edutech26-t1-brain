import { useState } from "react";
import { MATH_SYMBOL_TABS, type MathSymbolItem, type MathSymbolTab } from "@/lib/mathUtils";

interface MathSymbolBarProps {
  onInsert: (item: MathSymbolItem) => void;
}

export default function MathSymbolBar({ onInsert }: MathSymbolBarProps) {
  const [activeTab, setActiveTab] = useState<MathSymbolTab["id"]>("operaciones");
  const currentTab = MATH_SYMBOL_TABS.find((t) => t.id === activeTab) ?? MATH_SYMBOL_TABS[0]!;

  return (
    <div
      role="region"
      aria-label="Barra de símbolos matemáticos"
      className="rounded-xl border border-ecos-bubble-border bg-card p-2.5 shadow-xs"
    >
      <div
        role="tablist"
        aria-label="Categorías de símbolos matemáticos"
        className="flex gap-1.5 overflow-x-auto pb-2"
      >
        {MATH_SYMBOL_TABS.map((tab) => {
          const selected = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`sym-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`sym-panel-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-11 shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                selected
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-accent"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`sym-panel-${currentTab.id}`}
        aria-labelledby={`sym-tab-${currentTab.id}`}
        className="flex gap-2 overflow-x-auto pt-1 sm:flex-wrap"
      >
        {currentTab.items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.label}
            title={item.label}
            onClick={() => onInsert(item)}
            className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-control-border bg-background px-2.5 text-base font-semibold text-foreground transition-colors hover:bg-accent"
          >
            {item.display}
          </button>
        ))}
      </div>
    </div>
  );
}