import type { AppScreen, ThinkUpProject } from "../types";

interface NotificationsModalProps {
  isOpen: boolean;
  isDark: boolean;
  projects: ThinkUpProject[];
  onClose: () => void;
  onToggleTheme: () => void;
  onResetDemoData: () => void;
  onJumpToProject: (projectId: string, screen: AppScreen) => void;
}

export function NotificationsModal({
  isOpen,
  isDark,
  projects,
  onClose,
  onToggleTheme,
  onResetDemoData,
  onJumpToProject,
}: NotificationsModalProps) {
  if (!isOpen) return null;

  const reminders = projects.flatMap((project) => {
    const items: Array<{
      id: string;
      projectId: string;
      topic: string;
      message: string;
      actionLabel: string;
      targetScreen: AppScreen;
      tone: "primary" | "warning";
    }> = [];

    const unverifiedCount = project.step4Claims.filter((c) => !c.verified).length;
    if (unverifiedCount > 0) {
      items.push({
        id: `${project.id}-verify`,
        projectId: project.id,
        topic: project.topic,
        message: `尚有 ${unverifiedCount} 筆 AI 論點數據待實地確認來源`,
        actionLabel: "前往查核",
        targetScreen: "verify",
        tone: "warning",
      });
    }

    const unansweredCount = project.step2Questions.filter((q) => !q.answer.trim()).length;
    if (unansweredCount > 0) {
      items.push({
        id: `${project.id}-questions`,
        projectId: project.id,
        topic: project.topic,
        message: `還有 ${unansweredCount} 個反問引導尚未填寫自己的思考`,
        actionLabel: "回答提問",
        targetScreen: "questions",
        tone: "primary",
      });
    }

    return items;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-t-xl sm:rounded-lg p-5 flex flex-col gap-4 max-h-[82vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary icon-filled">
              notifications
            </span>
            <h2
              id="notifications-title"
              className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
            >
              思考提醒與個人偏好
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉提醒視窗"
            className="w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Reminders List */}
        <div className="flex flex-col gap-2.5">
          <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            待辦思考檢查（{reminders.length} 項）
          </span>
          {reminders.length === 0 ? (
            <div className="rounded-md bg-success-container text-on-success-container p-3.5 text-body-md">
              目前所有進行中的專題都已完成反思與來源查核！
            </div>
          ) : (
            reminders.map((rem) => (
              <div
                key={rem.id}
                className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                    {rem.topic}
                  </span>
                  <span
                    className={`text-body-md ${
                      rem.tone === "warning"
                        ? "text-warning dark:text-amber-300"
                        : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }`}
                  >
                    {rem.message}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onJumpToProject(rem.projectId, rem.targetScreen);
                    onClose();
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-md whitespace-nowrap"
                >
                  {rem.actionLabel}
                </button>
              </div>
            ))
          )}
        </div>

        {/* Preferences & Demo Reset */}
        <div className="border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 pt-3 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-label-lg text-light-on-surface dark:text-dark-on-surface">
                深色閱讀模式
              </span>
              <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                切換為深色低眩光夜間介面
              </span>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="min-h-[40px] px-3.5 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface text-label-md whitespace-nowrap"
            >
              {isDark ? "切換淺色" : "切換深色"}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-label-lg text-light-on-surface dark:text-dark-on-surface">
                重置專題範例資料
              </span>
              <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                恢復預設 4 件專題任務與原始進度
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                onResetDemoData();
                onClose();
              }}
              className="min-h-[40px] px-3.5 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high text-label-md whitespace-nowrap"
            >
              恢復預設
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
