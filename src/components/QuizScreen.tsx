import { useState } from "react";
import type { AppScreen, ThinkUpProject } from "../types";

interface QuizScreenProps {
  project: ThinkUpProject;
  onBack: () => void;
  onSelectOption: (optionId: string) => void;
  onUpdateSynthesis: (text: string) => void;
  onFinishQuiz: () => Promise<void>;
  onRegenerateQuiz: () => Promise<void>;
  onNavigate: (screen: AppScreen) => void;
}

export function QuizScreen({
  project,
  onBack,
  onSelectOption,
  onUpdateSynthesis,
  onFinishQuiz,
  onRegenerateQuiz,
  onNavigate,
}: QuizScreenProps) {
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showFinishBanner, setShowFinishBanner] = useState(project.step6Quiz.completed);

  const quiz = project.step6Quiz;
  const selectedOpt = quiz.options.find((o) => o.id === quiz.selectedOptionId) || null;
  const answeredCount = (selectedOpt ? 1 : 0) + (quiz.synthesisAnswer.trim().length > 0 ? 1 : 0);
  const progressPct = Math.round((answeredCount / 2) * 100);

  const handleFinish = async () => {
    if (!quiz.synthesisAnswer.trim()) {
      setErrorMsg("請先寫下你的簡答總結，說明原創觀察與 AI 延伸的界線。");
      return;
    }
    setErrorMsg(null);
    setIsEvaluating(true);
    try {
      await onFinishQuiz();
      setShowFinishBanner(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "無法完成思辨評量，請稍後再試。");
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleRegenerate = async () => {
    setErrorMsg(null);
    setIsRegenerating(true);
    try {
      await onRegenerateQuiz();
      setShowFinishBanner(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "無法重新產生情境題目，請稍後再試。");
    } finally {
      setIsRegenerating(false);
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
            aria-label="返回上一頁"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-100 shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <div className="flex flex-col min-w-0">
            <h1 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface leading-tight truncate">
              核心問答與思辨確認
            </h1>
            <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {project.topic}
            </span>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-label-md tabular-nums shrink-0 whitespace-nowrap">
          步驟 6/6
        </span>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-4 lg:px-0 pt-5 pb-28 lg:pb-8 flex flex-col gap-5">
        {/* Quiz Progress Card */}
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-body text-label-md text-light-primary dark:text-dark-primary">
              確認有邊使用 AI 邊思考
            </span>
            <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              第 {Math.max(1, answeredCount)} / 2 題
            </span>
          </div>
          <div
            className="w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-highest overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-light-primary dark:bg-dark-primary transition-all duration-300"
              style={{ width: `${Math.max(25, progressPct)}%` }}
            />
          </div>
        </article>

        {/* Question 1: Critical Thinking Scenario Choice */}
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-5 flex flex-col gap-4">
          <header className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-light-primary dark:text-dark-primary">
                <span className="material-symbols-outlined text-[18px] icon-filled" aria-hidden="true">
                  quiz
                </span>
                <span className="font-body text-label-md">題目 1 · 觀念辨析</span>
              </div>
              <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                {quiz.question}
              </h2>
            </div>

            <button
              type="button"
              disabled={isRegenerating}
              onClick={handleRegenerate}
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:border-light-primary transition-colors whitespace-nowrap disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                refresh
              </span>
              <span>{isRegenerating ? "出題中" : "AI 換一題"}</span>
            </button>
          </header>

          <div className="flex flex-col gap-2.5" role="radiogroup" aria-label="思辨選擇題">
            {quiz.options.map((opt) => {
              const isSelected = opt.id === quiz.selectedOptionId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onSelectOption(opt.id)}
                  className={`w-full min-h-[48px] text-left rounded-md border p-3.5 flex items-start gap-3 transition-colors duration-100 ${
                    isSelected
                      ? "bg-light-secondary-container/50 dark:bg-dark-secondary-container/50 border-light-primary dark:border-dark-primary"
                      : "bg-light-surface-container-low dark:bg-dark-surface-container-high border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary"
                  }`}
                >
                  <span
                    className={`mt-0.5 w-4 h-4 rounded-full shrink-0 flex items-center justify-center ${
                      isSelected
                        ? "border-4 border-light-primary dark:border-dark-primary bg-light-surface-container-lowest dark:bg-dark-surface-container"
                        : "border border-light-outline dark:border-dark-outline"
                    }`}
                  />
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    {opt.text}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Instant Reasoning Feedback */}
          {selectedOpt && (
            <div
              className={`rounded-md p-3.5 flex items-start gap-2.5 ${
                selectedOpt.isCorrect
                  ? "bg-success-container text-on-success-container"
                  : "bg-warning-container text-on-warning-container"
              }`}
            >
              <span className="material-symbols-outlined text-[18px] mt-0.5 shrink-0 icon-filled" aria-hidden="true">
                {selectedOpt.isCorrect ? "check_circle" : "info"}
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-lg">
                  {selectedOpt.isCorrect ? "思辨邏輯正確" : "再想一下查核到的限制"}
                </span>
                <p className="font-body text-body-md text-pretty">
                  {selectedOpt.isCorrect ? quiz.correctFeedback : quiz.incorrectFeedback}
                </p>
              </div>
            </div>
          )}
        </article>

        {/* Question 2: Own-Words Synthesis Verification */}
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-5 flex flex-col gap-4">
          <header className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-light-primary dark:text-dark-primary">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                record_voice_over
              </span>
              <span className="font-body text-label-md">題目 2 · 用自己的話說明</span>
            </div>
            <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              {quiz.synthesisPrompt}
            </h2>
          </header>

          <label className="flex flex-col gap-1.5">
            <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
              我的簡答總結
            </span>
            <textarea
              rows={3}
              value={quiz.synthesisAnswer}
              onChange={(e) => onUpdateSynthesis(e.target.value)}
              placeholder="用 1–2 句話區分你的原創觀察與 AI 提供的延伸視角..."
              className="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:ring-2 focus:ring-light-primary/20 focus:bg-light-surface-container-lowest dark:focus:bg-dark-surface-container focus:outline-none transition-colors duration-100 resize-none"
            />
          </label>

          <footer className="pt-1 flex flex-col gap-2.5">
            <button
              type="button"
              disabled={isEvaluating}
              onClick={handleFinish}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:bg-light-primary-container active:scale-[0.99] transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 disabled:opacity-65"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isEvaluating ? "hourglass_top" : "analytics"}
              </span>
              <span>
                {isEvaluating ? "正在評估思辨貢獻與總結..." : "完成測驗，查看思考分析報告"}
              </span>
            </button>

            {errorMsg && (
              <div className="rounded-md bg-light-error-container text-light-on-error-container px-3.5 py-2.5 text-body-md">
                {errorMsg}
              </div>
            )}

            {showFinishBanner && (
              <div className="rounded-md bg-light-secondary-container dark:bg-dark-secondary-container px-3.5 py-3 text-light-on-secondary-container dark:text-dark-on-secondary-container text-body-md flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span>
                    已通過思辨檢核！本次專題的「自主思考貢獻度」為{" "}
                    <strong className="tabular-nums">{project.step5Metrics.selfRatio}%</strong>
                    （檢核分數 <strong className="tabular-nums">{quiz.finalScore}%</strong>）。
                  </span>
                </div>
                {quiz.evaluationFeedback && (
                  <p className="text-label-md opacity-90">{quiz.evaluationFeedback}</p>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate("analysis")}
                  className="self-start px-3 py-1.5 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-md whitespace-nowrap"
                >
                  前往步驟 5 查看完整分析報告
                </button>
              </div>
            )}
          </footer>
        </article>
      </main>
    </div>
  );
}
