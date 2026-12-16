import type { AppScreen, ThinkUpProject } from "../types";

interface DesktopSidebarProps {
  currentScreen: AppScreen;
  projects: ThinkUpProject[];
  activeProjectId: string;
  unreadRemindersCount: number;
  onNavigate: (screen: AppScreen) => void;
  onSelectProject: (projectId: string) => void;
  onCreateNewProject: () => void;
  onOpenNotifications: () => void;
}

const DESKTOP_NAV: Array<{
  id: AppScreen;
  label: string;
  stepHint: string;
  icon: string;
}> = [
  { id: "overview", label: "任務總覽與想法", stepHint: "步驟 1", icon: "home" },
  { id: "questions", label: "思考提問", stepHint: "步驟 2", icon: "help_outline" },
  { id: "cothink", label: "AI 協作延伸", stepHint: "步驟 3", icon: "auto_awesome" },
  { id: "verify", label: "查核來源", stepHint: "步驟 4", icon: "fact_check" },
  { id: "analysis", label: "思考分析報告", stepHint: "步驟 5", icon: "analytics" },
  { id: "quiz", label: "核心問答檢核", stepHint: "步驟 6", icon: "quiz" },
];

export function DesktopSidebar({
  currentScreen,
  projects,
  activeProjectId,
  unreadRemindersCount,
  onNavigate,
  onSelectProject,
  onCreateNewProject,
  onOpenNotifications,
}: DesktopSidebarProps) {
  return (
    <aside className="hidden lg:flex flex-col gap-5 w-[290px] shrink-0 sticky top-6 self-start">
      {/* Brand Card */}
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-md bg-light-primary dark:bg-dark-primary flex items-center justify-center text-light-on-primary dark:text-dark-on-primary shrink-0">
            <span className="material-symbols-outlined text-[20px] icon-filled" aria-hidden="true">
              psychology
            </span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface leading-tight whitespace-nowrap">
              ThinkUp
            </span>
            <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
              先思考，再問 AI
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label="思考提醒與設定"
          className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors duration-100 shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            notifications
          </span>
          {unreadRemindersCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-light-primary text-light-on-primary text-[11px] font-semibold flex items-center justify-center tabular-nums">
              {unreadRemindersCount}
            </span>
          )}
        </button>
      </div>

      {/* 6-Step Workspace Navigation */}
      <nav
        aria-label="思考流程導覽"
        className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-2.5 flex flex-col gap-1"
      >
        <div className="px-2.5 py-1.5 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          六步驟思辨流程
        </div>
        {DESKTOP_NAV.map((item) => {
          const isActive = currentScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`w-full min-h-[44px] px-3 py-2 rounded-md flex items-center justify-between gap-2 text-left transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                isActive
                  ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                  : "text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`material-symbols-outlined text-[18px] shrink-0 ${isActive ? "icon-filled" : ""}`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="font-body text-label-lg truncate">{item.label}</span>
              </span>
              <span
                className={`text-label-sm tabular-nums shrink-0 ${
                  isActive
                    ? "text-light-on-primary/90 dark:text-dark-on-primary/90"
                    : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
                }`}
              >
                {item.stepHint}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Active Project Switcher */}
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            專題任務清單
          </span>
          <button
            type="button"
            onClick={onCreateNewProject}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-sm text-label-md text-light-primary dark:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              add
            </span>
            <span>新專題</span>
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          {projects.map((p) => {
            const isSelected = p.id === activeProjectId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectProject(p.id)}
                className={`w-full text-left rounded-md px-3 py-2.5 border transition-colors duration-100 flex flex-col gap-1 ${
                  isSelected
                    ? "bg-light-surface-container-low dark:bg-dark-surface-container-high border-light-primary dark:border-dark-primary"
                    : "bg-transparent border-transparent hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-high/50"
                }`}
              >
                <span className="text-label-lg text-light-on-surface dark:text-dark-on-surface line-clamp-1">
                  {p.topic}
                </span>
                <span className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  步驟 {p.currentStep}/6 · {p.statusLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
