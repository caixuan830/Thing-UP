import { useState, useRef, useEffect } from "react";
import type { AppScreen, ThinkUpProject } from "../types";

interface QuestionsCoThinkScreenProps {
  project: ThinkUpProject;
  focusSection: "questions" | "cothink";
  onBack: () => void;
  onUpdateAnswer: (questionIndex: number, answer: string) => void;
  onRefreshCoThink: () => Promise<void>;
  onToggleAngle: (angleId: string) => void;
  onNavigate: (screen: AppScreen) => void;
}

export function QuestionsCoThinkScreen({
  project,
  focusSection,
  onBack,
  onUpdateAnswer,
  onRefreshCoThink,
  onToggleAngle,
  onNavigate,
}: QuestionsCoThinkScreenProps) {
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [isUpdatingAi, setIsUpdatingAi] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const reflectionRef = useRef<HTMLTextAreaElement>(null);
  const aiCardRef = useRef<HTMLElement>(null);
  const step2CardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setActiveQuestionIdx(0);
    setErrorMsg(null);
    setSuccessMsg(null);
  }, [project.id]);

  useEffect(() => {
    if (focusSection === "cothink" && aiCardRef.current) {
      aiCardRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (focusSection === "questions" && step2CardRef.current) {
      step2CardRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [focusSection]);

  const currentQuestion = project.step2Questions[activeQuestionIdx] || project.step2Questions[0];

  const handleChipClick = (angleText: string) => {
    if (!currentQuestion) return;
    const currentVal = currentQuestion.answer.trim();
    const nextVal = currentVal ? `${currentVal}\n${angleText}` : angleText;
    onUpdateAnswer(activeQuestionIdx, nextVal);
    reflectionRef.current?.focus();
  };

  const handleUpdateReflectionAndFetchAI = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsUpdatingAi(true);
    try {
      await onRefreshCoThink();
      setSuccessMsg("已根據你的反思更新步驟 3 的 AI 延伸切角與步驟 4 待查核論點！");
      aiCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "無法更新 AI 協作建議，請稍後再試。");
    } finally {
      setIsUpdatingAi(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen lg:min-h-0">
      {/* Contextual Header */}
      <header className="sticky top-0 lg:static z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 px-4 lg:px-0 py-3 lg:pb-4 lg:pt-0 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="返回任務總覽"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-100 shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <div className="flex flex-col min-w-0">
            <h1 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface leading-tight truncate">
              AI 反思提問與引導
            </h1>
            <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {project.topic}
            </span>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-label-md tabular-nums shrink-0 whitespace-nowrap">
          步驟 2–3/6
        </span>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-4 lg:px-0 pt-5 pb-28 lg:pb-8 flex flex-col gap-5">
        {/* Anchored Original Idea Card (Step 1 Summary) */}
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 flex flex-col gap-2">
          <header className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-light-primary dark:text-dark-primary">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                edit_note
              </span>
              <span className="font-body text-label-md">你原本的假設（步驟 1）</span>
            </div>
            <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              已封存
            </span>
          </header>
          <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty">
            「{project.initialIdea}」
          </p>
        </article>

        {/* Step 2 Card: Socratic Reflection Questions (Before AI Answers) */}
        {currentQuestion && (
          <article
            ref={step2CardRef}
            className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-5 flex flex-col gap-4"
          >
            <header className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-light-primary dark:text-dark-primary">
                  <span className="material-symbols-outlined text-[18px] icon-filled" aria-hidden="true">
                    help_outline
                  </span>
                  <span className="font-body text-label-md">
                    步驟 2 · 先回答問題，暫不直接給答案
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance">
                  {currentQuestion.question}
                </h2>
              </div>

              {/* Question Switcher Pill */}
              <button
                type="button"
                onClick={() =>
                  setActiveQuestionIdx((prev) => (prev + 1) % project.step2Questions.length)
                }
                title="點擊切換下一題反思問題"
                className="min-h-[32px] px-2.5 py-1 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-label-md tabular-nums shrink-0 whitespace-nowrap hover:opacity-90 transition-opacity"
              >
                提問 {activeQuestionIdx + 1}/{project.step2Questions.length}
              </button>
            </header>

            {project.step2Questions.length > 1 && (
              <div className="flex items-center gap-2">
                {project.step2Questions.map((q, idx) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setActiveQuestionIdx(idx)}
                    className={`px-3 py-1 rounded-sm text-label-md transition-colors whitespace-nowrap ${
                      idx === activeQuestionIdx
                        ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                        : "bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    }`}
                  >
                    問題 {idx + 1} {q.answer.trim() ? "✓" : ""}
                  </button>
                ))}
              </div>
            )}

            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {currentQuestion.hint}
            </p>

            {/* Reflection Input */}
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                我的反思與修正
              </span>
              <textarea
                ref={reflectionRef}
                rows={3}
                value={currentQuestion.answer}
                onChange={(e) => onUpdateAnswer(activeQuestionIdx, e.target.value)}
                placeholder="寫下你認為可能被忽略的阻礙或新假設..."
                className="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:ring-2 focus:ring-light-primary/20 focus:bg-light-surface-container-lowest dark:focus:bg-dark-surface-container focus:outline-none transition-colors duration-100 resize-none"
              />
            </label>

            {/* Perspective Chips */}
            <div className="flex flex-col gap-2">
              <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                切換思考視角：
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {currentQuestion.chips.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => handleChipClick(chip.angle)}
                    className="min-h-[36px] inline-flex items-center px-3 py-1.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary hover:text-light-primary dark:hover:border-dark-primary dark:hover:text-dark-primary font-body text-label-md transition-colors duration-100 whitespace-nowrap"
                  >
                    <span>+ {chip.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <footer className="pt-1 flex flex-col gap-2">
              <button
                type="button"
                disabled={isUpdatingAi}
                onClick={handleUpdateReflectionAndFetchAI}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-label-lg hover:bg-light-surface-variant dark:hover:bg-dark-surface-container-highest transition-colors duration-100 disabled:opacity-65"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {isUpdatingAi ? "hourglass_top" : "check_circle"}
                </span>
                <span>
                  {isUpdatingAi
                    ? "正在依據你的反思更新 AI 協作建議..."
                    : "更新我的反思，檢視 AI 協作建議"}
                </span>
              </button>

              {errorMsg && (
                <div className="rounded-md bg-light-error-container text-light-on-error-container px-3.5 py-2.5 text-body-md">
                  {errorMsg}
                </div>
              )}

              {successMsg && (
                <div className="rounded-md bg-success-container text-on-success-container px-3.5 py-2.5 text-body-md">
                  {successMsg}
                </div>
              )}
            </footer>
          </article>
        )}

        {/* Step 3 Card: AI Co-Thinking Assistance */}
        <article
          ref={aiCardRef}
          id="ai-cothink-card"
          className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-5 flex flex-col gap-4"
        >
          <header className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-light-primary dark:text-dark-primary">
                <span className="material-symbols-outlined text-[18px] icon-filled" aria-hidden="true">
                  auto_awesome
                </span>
                <span className="font-body text-label-md">步驟 3 · AI 協助延伸思考</span>
              </div>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                根據你的反思，建議探索兩個方向
              </h2>
            </div>
          </header>

          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            {project.step3Summary}
          </p>

          {/* Two Focused Co-Thinking Angle Cards */}
          <div className="flex flex-col gap-2.5">
            {project.step3Angles.map((angle) => (
              <button
                key={angle.id}
                type="button"
                onClick={() => onToggleAngle(angle.id)}
                className={`w-full text-left rounded-md border p-3.5 flex flex-col gap-1 transition-colors duration-100 ${
                  angle.selected
                    ? "bg-light-secondary-container/40 dark:bg-dark-secondary-container/40 border-light-primary dark:border-dark-primary"
                    : "bg-light-surface-container-low dark:bg-dark-surface-container-high border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-body text-label-md text-light-primary dark:text-dark-primary">
                    {angle.tag}
                  </span>
                  <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {angle.selected ? "已納入研究視角" : "點擊納入"}
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  {angle.description}
                </p>
              </button>
            ))}
          </div>

          <footer className="pt-1 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onNavigate("verify")}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:bg-light-primary-container active:scale-[0.99] transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                fact_check
              </span>
              <span>帶著觀點，前往查核確認</span>
            </button>
          </footer>
        </article>
      </main>
    </div>
  );
}
