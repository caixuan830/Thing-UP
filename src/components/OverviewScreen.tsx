import { useState, useRef, useEffect } from "react";
import type { AppScreen, ThinkUpProject } from "../types";

interface OverviewScreenProps {
  project: ThinkUpProject;
  allProjects: ThinkUpProject[];
  unreadRemindersCount: number;
  onUpdateIdea: (topic: string, initialIdea: string) => void;
  onStartThinking: (topic: string, initialIdea: string) => Promise<void>;
  onSelectProject: (projectId: string) => void;
  onCreateNewProject: () => void;
  onNavigate: (screen: AppScreen) => void;
  onOpenNotifications: () => void;
}

const STEP_PILLS: Array<{
  step: number;
  label: string;
  icon: string;
  screen: AppScreen;
}> = [
  { step: 1, label: "1. 自己想法", icon: "edit_note", screen: "overview" },
  { step: 2, label: "2. 思考提問", icon: "help_outline", screen: "questions" },
  { step: 3, label: "3. AI 協作", icon: "auto_awesome", screen: "cothink" },
  { step: 4, label: "4. 查核確認", icon: "fact_check", screen: "verify" },
  { step: 5, label: "5. 查看分析", icon: "analytics", screen: "analysis" },
  { step: 6, label: "6. 問答檢核", icon: "quiz", screen: "quiz" },
];

const ANGLE_CHIPS = [
  { label: "+ 預期受眾", prompt: "我預期主要受眾是：" },
  { label: "+ 可能盲點", prompt: "這個假設可能的盲點是：" },
  { label: "+ 驗證指標", prompt: "我想驗證的關鍵數據是：" },
];

export function OverviewScreen({
  project,
  allProjects,
  unreadRemindersCount,
  onUpdateIdea,
  onStartThinking,
  onSelectProject,
  onCreateNewProject,
  onNavigate,
  onOpenNotifications,
}: OverviewScreenProps) {
  const [topic, setTopic] = useState(project.topic);
  const [idea, setIdea] = useState(project.initialIdea);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setTopic(project.topic);
    setIdea(project.initialIdea);
    setFeedbackMsg(null);
    setErrorMsg(null);
  }, [project.id, project.topic, project.initialIdea]);

  const charCount = idea.trim().length;
  const ongoingTasks = allProjects.filter((p) => p.id !== project.id);

  const handleInsertChip = (promptText: string) => {
    const current = idea.trim();
    const updated = current ? `${current}\n${promptText}` : promptText;
    setIdea(updated);
    onUpdateIdea(topic, updated);
    textareaRef.current?.focus();
  };

  const handleSubmit = async () => {
    if (!topic.trim() || !idea.trim()) {
      setErrorMsg("請先填寫「專題研究主題」與「我的初步想法與假設」。");
      return;
    }
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      await onStartThinking(topic.trim(), idea.trim());
      const snippet = idea.trim().slice(0, 14);
      setFeedbackMsg(
        `已封存你的原始想法！系統已根據「${snippet}${idea.trim().length > 14 ? "..." : ""}」的假設，準備好 ${project.step2Questions.length || 2} 個反問問題。`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "無法生成引導提問，請稍後再試。");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen lg:min-h-0">
      {/* Top App Header (Mobile / Tablet) */}
      <header className="lg:hidden sticky top-0 z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-md bg-light-primary dark:bg-dark-primary flex items-center justify-center text-light-on-primary dark:text-dark-on-primary">
            <span className="material-symbols-outlined text-[20px] icon-filled" aria-hidden="true">
              psychology
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface leading-tight">
              ThinkUp
            </span>
            <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              先思考，再問 AI
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label="思考提醒與通知"
          className="relative inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            notifications
          </span>
          {unreadRemindersCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-light-primary text-light-on-primary text-[11px] font-semibold flex items-center justify-center tabular-nums">
              {unreadRemindersCount}
            </span>
          )}
        </button>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-4 lg:px-0 pt-5 lg:pt-0 pb-28 lg:pb-8 flex flex-col gap-6">
        {/* Greeting & 6-Step Flow Overview */}
        <section aria-labelledby="flow-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h1
              id="flow-heading"
              className="font-headline text-headline-lg-mobile lg:text-[28px] lg:leading-[34px] text-light-on-surface dark:text-dark-on-surface text-balance"
            >
              開始你的專題思考
            </h1>
            <button
              type="button"
              onClick={onCreateNewProject}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary hover:border-light-primary text-label-md transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                add
              </span>
              <span>新增專題</span>
            </button>
          </div>

          {/* 6-Step Progress Pills */}
          <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6 gap-2" role="list" aria-label="思考循環步驟">
            {STEP_PILLS.map((pill) => {
              const isCurrent = pill.step === 1;
              const isCompleted = pill.step < project.currentStep;
              return (
                <button
                  key={pill.step}
                  type="button"
                  role="listitem"
                  onClick={() => onNavigate(pill.screen)}
                  className={`min-h-[40px] px-2.5 py-2 rounded-md flex items-center gap-1.5 text-left transition-colors duration-100 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    isCurrent
                      ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                      : isCompleted
                      ? "bg-light-secondary-container/70 text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container border border-light-outline-variant/60 dark:border-dark-outline-variant"
                      : "bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-light-primary dark:hover:border-dark-primary"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[15px] shrink-0 ${isCurrent ? "icon-filled" : ""}`}
                    aria-hidden="true"
                  >
                    {pill.icon}
                  </span>
                  <span className="font-body text-label-md truncate">{pill.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 1 Card: Enter Your Own Idea First */}
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-5 flex flex-col gap-4">
          <header className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                先寫下你的初步想法
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                在向 AI 尋求協助前，先用自己的話記錄專題切角與假設。
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-label-md tabular-nums shrink-0 whitespace-nowrap">
              步驟 1/6
            </span>
          </header>

          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
          >
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                專題研究主題
              </span>
              <input
                type="text"
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  onUpdateIdea(e.target.value, idea);
                }}
                placeholder="例如：校園食物浪費減量與剩食共享機制"
                className="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:ring-2 focus:ring-light-primary/20 focus:bg-light-surface-container-lowest dark:focus:bg-dark-surface-container focus:outline-none transition-colors duration-100"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                  我的初步想法與假設
                </span>
                <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {charCount} 字
                </span>
              </div>
              <textarea
                ref={textareaRef}
                rows={4}
                value={idea}
                onChange={(e) => {
                  setIdea(e.target.value);
                  onUpdateIdea(topic, e.target.value);
                }}
                placeholder="寫下你目前觀察到的現象、核心假設，或想驗證的研究問題..."
                className="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:ring-2 focus:ring-light-primary/20 focus:bg-light-surface-container-lowest dark:focus:bg-dark-surface-container focus:outline-none transition-colors duration-100 resize-none"
              />
            </label>

            {/* Quick Thinking Angle Chips */}
            <div className="flex flex-col gap-2">
              <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                補充思考切角（點擊插入提示）：
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {ANGLE_CHIPS.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => handleInsertChip(chip.prompt)}
                    className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary hover:text-light-primary dark:hover:border-dark-primary dark:hover:text-dark-primary font-body text-label-md transition-colors duration-100 whitespace-nowrap"
                  >
                    <span>{chip.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <footer className="pt-1 flex flex-col gap-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:bg-light-primary-container active:scale-[0.99] transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 disabled:opacity-65"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {isSubmitting ? "hourglass_top" : "psychology"}
                </span>
                <span>
                  {isSubmitting ? "正在為你生成蘇格拉底式反思提問..." : "記錄想法，進入思考提問"}
                </span>
              </button>

              {errorMsg && (
                <div className="rounded-md bg-light-error-container text-light-on-error-container px-3.5 py-2.5 text-body-md">
                  {errorMsg}
                </div>
              )}

              {feedbackMsg && (
                <div className="rounded-md bg-light-secondary-container dark:bg-dark-secondary-container px-3.5 py-2.5 text-light-on-secondary-container dark:text-dark-on-secondary-container text-body-md flex items-center justify-between gap-3">
                  <span>{feedbackMsg}</span>
                  <button
                    type="button"
                    onClick={() => onNavigate("questions")}
                    className="shrink-0 px-3 py-1 rounded-sm bg-light-primary text-light-on-primary text-label-md whitespace-nowrap"
                  >
                    前往提問
                  </button>
                </div>
              )}
            </footer>
          </form>
        </article>

        {/* Ongoing Research Tasks Section */}
        <section aria-labelledby="tasks-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2
              id="tasks-heading"
              className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface"
            >
              進行中的專題任務
            </h2>
            <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              共 {ongoingTasks.length} 件
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {ongoingTasks.map((task) => {
              const badgeStyles =
                task.statusTone === "success"
                  ? "bg-success-container text-on-success-container"
                  : task.statusTone === "warning"
                  ? "bg-warning-container text-on-warning-container"
                  : "bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container";

              const statusTextColor =
                task.statusTone === "success"
                  ? "text-success dark:text-emerald-300"
                  : task.statusTone === "warning"
                  ? "text-warning dark:text-amber-300"
                  : "text-light-primary dark:text-dark-primary";

              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => onSelectProject(task.id)}
                  className="w-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 flex items-center justify-between gap-3 hover:border-light-primary dark:hover:border-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full font-body text-label-md tabular-nums whitespace-nowrap ${badgeStyles}`}
                      >
                        步驟 {task.currentStep}/6
                      </span>
                      <span className={`font-body text-label-md tabular-nums ${statusTextColor}`}>
                        {task.statusLabel}
                      </span>
                    </div>
                    <h3 className="font-body text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {task.topic}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {task.cardSummary}
                    </p>
                  </div>
                  <span
                    className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant text-[20px] shrink-0"
                    aria-hidden="true"
                  >
                    chevron_right
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
