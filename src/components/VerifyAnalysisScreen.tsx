import { useState, useRef, useEffect } from "react";
import type { AppScreen, ThinkUpProject } from "../types";

interface VerifyAnalysisScreenProps {
  project: ThinkUpProject;
  focusSection: "verify" | "analysis";
  onBack: () => void;
  onToggleClaimVerified: (claimId: string) => void;
  onRequestVerifyGuide: (claimId: string) => Promise<void>;
  onNavigate: (screen: AppScreen) => void;
}

export function VerifyAnalysisScreen({
  project,
  focusSection,
  onBack,
  onToggleClaimVerified,
  onRequestVerifyGuide,
  onNavigate,
}: VerifyAnalysisScreenProps) {
  const [loadingClaimId, setLoadingClaimId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const verifyCardRef = useRef<HTMLElement>(null);
  const analysisCardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (focusSection === "analysis" && analysisCardRef.current) {
      analysisCardRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (focusSection === "verify" && verifyCardRef.current) {
      verifyCardRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [focusSection]);

  const verifiedCount = project.step4Claims.filter((c) => c.verified).length;
  const totalClaims = project.step4Claims.length;
  const allVerified = totalClaims > 0 && verifiedCount === totalClaims;

  const handleFetchGuide = async (claimId: string) => {
    setErrorMsg(null);
    setLoadingClaimId(claimId);
    try {
      await onRequestVerifyGuide(claimId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "無法取得查核建議，請稍後重試。");
    } finally {
      setLoadingClaimId(null);
    }
  };

  const skillItems = [
    { label: "自主提問深度", score: project.step5Metrics.skills.questionDepth },
    { label: "資訊查核嚴謹度", score: project.step5Metrics.skills.factCheckRigor },
    { label: "多角度思辨", score: project.step5Metrics.skills.multiPerspective },
    { label: "問題拆解能力", score: project.step5Metrics.skills.problemDecomposition },
  ];

  return (
    <div className="flex flex-col min-h-screen lg:min-h-0">
      {/* Contextual Header */}
      <header className="sticky top-0 lg:static z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 px-4 lg:px-0 py-3 lg:pb-4 lg:pt-0 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="返回 AI 反思引導"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-100 shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <div className="flex flex-col min-w-0">
            <h1 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface leading-tight truncate">
              查核確認與思考分析
            </h1>
            <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {project.topic}
            </span>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-label-md tabular-nums shrink-0 whitespace-nowrap">
          步驟 4–5/6
        </span>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-4 lg:px-0 pt-5 pb-28 lg:pb-8 flex flex-col gap-5">
        {/* Step 4 Card: Fact-Check & Source Verification */}
        <article
          ref={verifyCardRef}
          className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-5 flex flex-col gap-4"
        >
          <header className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-light-primary dark:text-dark-primary">
                <span className="material-symbols-outlined text-[18px] icon-filled" aria-hidden="true">
                  fact_check
                </span>
                <span className="font-body text-label-md">步驟 4 · 查核 AI 論點與來源</span>
              </div>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                核對關鍵數據與假設前提
              </h2>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full font-body text-label-md tabular-nums shrink-0 whitespace-nowrap ${
                allVerified
                  ? "bg-success-container text-on-success-container"
                  : "bg-warning-container text-on-warning-container"
              }`}
            >
              {verifiedCount}/{totalClaims} 已查核
            </span>
          </header>

          {errorMsg && (
            <div className="rounded-md bg-light-error-container text-light-on-error-container px-3.5 py-2.5 text-body-md">
              {errorMsg}
            </div>
          )}

          <div className="flex flex-col gap-3">
            {project.step4Claims.map((claimItem, idx) => {
              const isFirstPreset = idx === 0 && claimItem.sourceLabel === "衛福部食安指引";
              return (
                <div
                  key={claimItem.id}
                  className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant p-3.5 flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full font-body text-label-md whitespace-nowrap ${
                        claimItem.verified
                          ? "bg-success-container text-on-success-container"
                          : "bg-warning-container text-on-warning-container"
                      }`}
                    >
                      {claimItem.verified
                        ? isFirstPreset
                          ? "已核對來源"
                          : "已實地核對"
                        : "待實地確認"}
                    </span>
                    <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {claimItem.sourceLabel}
                    </span>
                  </div>

                  <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    {claimItem.claim}
                  </p>

                  {claimItem.aiGuide && (
                    <div className="rounded-sm bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 px-3 py-2 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      查核指引：{claimItem.aiGuide}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => onToggleClaimVerified(claimItem.id)}
                      className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-primary hover:border-light-primary dark:hover:border-dark-primary font-body text-label-md transition-colors duration-100 whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        {claimItem.verified ? "task_alt" : "check_circle"}
                      </span>
                      <span>
                        {claimItem.verified ? "已完成查核（點擊取消）" : "標記為已實地查核"}
                      </span>
                    </button>

                    {!claimItem.aiGuide && (
                      <button
                        type="button"
                        disabled={loadingClaimId === claimItem.id}
                        onClick={() => handleFetchGuide(claimItem.id)}
                        className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-transparent border border-light-outline-variant/70 dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:border-light-primary font-body text-label-md transition-colors duration-100 whitespace-nowrap disabled:opacity-60"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          search_check
                        </span>
                        <span>
                          {loadingClaimId === claimItem.id ? "產生指引中..." : "查核方法建議"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        {/* Step 5 Card: Thinking Analysis Report */}
        <article
          ref={analysisCardRef}
          className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-5 flex flex-col gap-4"
        >
          <header className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-light-primary dark:text-dark-primary">
                <span className="material-symbols-outlined text-[18px] icon-filled" aria-hidden="true">
                  analytics
                </span>
                <span className="font-body text-label-md">步驟 5 · 查看思考分析</span>
              </div>
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                自主思考與 AI 協作比重
              </h2>
            </div>
          </header>

          {/* Ratio Bar */}
          <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high p-3.5 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-label-md text-light-primary dark:text-dark-primary tabular-nums">
                自主思考貢獻 {project.step5Metrics.selfRatio}%
              </span>
              <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                AI 延伸輔助 {project.step5Metrics.aiRatio}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container overflow-hidden flex">
              <div
                className="h-full bg-light-primary dark:bg-dark-primary rounded-l-full transition-all duration-300"
                style={{ width: `${project.step5Metrics.selfRatio}%` }}
              />
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {project.step5Metrics.summary}
            </p>
          </div>

          {/* 4 Thinking Skill Metrics */}
          <div className="grid grid-cols-2 gap-3">
            {skillItems.map((metric) => (
              <div
                key={metric.label}
                className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant p-3 flex flex-col gap-1.5"
              >
                <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {metric.label}
                </span>
                <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {metric.score}
                </span>
                <div className="w-full h-1.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-highest overflow-hidden">
                  <div
                    className="h-full bg-light-primary dark:bg-dark-primary rounded-full transition-all duration-300"
                    style={{ width: `${metric.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <footer className="pt-1">
            <button
              type="button"
              onClick={() => onNavigate("quiz")}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:bg-light-primary-container active:scale-[0.99] transition-colors duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                quiz
              </span>
              <span>進入步驟 6：開始思辨問答檢核</span>
            </button>
          </footer>
        </article>
      </main>
    </div>
  );
}
