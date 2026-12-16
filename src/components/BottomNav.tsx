import type { AppScreen } from "../types";

interface BottomNavProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

const NAV_ITEMS: Array<{
  id: AppScreen;
  label: string;
  icon: string;
  matchScreens: AppScreen[];
}> = [
  { id: "overview", label: "總覽", icon: "home", matchScreens: ["overview"] },
  { id: "questions", label: "提問", icon: "help_outline", matchScreens: ["questions"] },
  { id: "cothink", label: "AI 協作", icon: "auto_awesome", matchScreens: ["cothink"] },
  { id: "verify", label: "查核", icon: "fact_check", matchScreens: ["verify"] },
  { id: "analysis", label: "分析", icon: "analytics", matchScreens: ["analysis", "quiz"] },
];

export function BottomNav({ currentScreen, onNavigate }: BottomNavProps) {
  return (
    <nav
      aria-label="主導覽列"
      className="lg:hidden fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-light-surface-container-lowest dark:bg-dark-surface-container border-t border-light-outline-variant dark:border-dark-outline-variant px-2 py-1.5 grid grid-cols-5 items-center"
    >
      {NAV_ITEMS.map((item) => {
        const isActive = item.matchScreens.includes(currentScreen);
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            aria-current={isActive ? "page" : undefined}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 py-1 transition-colors duration-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md ${
              isActive
                ? "text-light-primary dark:text-dark-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            }`}
          >
            <span
              className={`material-symbols-outlined text-[22px] ${isActive ? "icon-filled" : ""}`}
              aria-hidden="true"
            >
              {item.icon}
            </span>
            <span className="font-body text-label-md">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
