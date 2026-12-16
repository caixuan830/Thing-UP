import { useState, useEffect, useMemo } from "react";
import type { AppScreen, ThinkUpProject } from "./types";
import { SEED_PROJECTS } from "./data/seedProjects";
import { BottomNav } from "./components/BottomNav";
import { DesktopSidebar } from "./components/DesktopSidebar";
import { NotificationsModal } from "./components/NotificationsModal";
import { OverviewScreen } from "./components/OverviewScreen";
import { QuestionsCoThinkScreen } from "./components/QuestionsCoThinkScreen";
import { VerifyAnalysisScreen } from "./components/VerifyAnalysisScreen";
import { QuizScreen } from "./components/QuizScreen";

const STORAGE_KEY_PROJECTS = "thinkup_projects_v1";
const STORAGE_KEY_ACTIVE = "thinkup_active_id_v1";
const STORAGE_KEY_THEME = "thinkup_dark_v1";

function loadInitialProjects(): ThinkUpProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PROJECTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore invalid storage
  }
  return SEED_PROJECTS;
}

function recalculateMetrics(project: ThinkUpProject): ThinkUpProject {
  const answeredCount = project.step2Questions.filter((q) => q.answer.trim().length > 10).length;
  const totalQ = Math.max(1, project.step2Questions.length);
  const verifiedCount = project.step4Claims.filter((c) => c.verified).length;
  const totalClaims = Math.max(1, project.step4Claims.length);
  const selectedCorrect = project.step6Quiz.options.some(
    (o) => o.id === project.step6Quiz.selectedOptionId && o.isCorrect
  );
  const hasSynthesis = project.step6Quiz.synthesisAnswer.trim().length > 15;

  // Keep baseline metrics crisp and responsive to user's actual engagement
  const ideaBonus = Math.min(12, Math.floor(project.initialIdea.trim().length / 15));
  const reflectionBonus = Math.round((answeredCount / totalQ) * 14);
  const verifyBonus = Math.round((verifiedCount / totalClaims) * 14);
  const quizBonus = (selectedCorrect ? 6 : 0) + (hasSynthesis ? 6 : 0);

  const selfRatio = Math.min(92, Math.max(54, 46 + ideaBonus + reflectionBonus + verifyBonus + quizBonus));
  const aiRatio = 100 - selfRatio;

  const questionDepth = Math.min(98, 66 + reflectionBonus * 2 + (project.initialIdea.trim().length > 30 ? 4 : 0));
  const factCheckRigor = Math.min(98, 56 + Math.round((verifiedCount / totalClaims) * 34));
  const multiPerspective = Math.min(
    98,
    68 + project.step3Angles.filter((a) => a.selected).length * 8 + (answeredCount > 0 ? 6 : 0)
  );
  const problemDecomposition = Math.min(98, 66 + (hasSynthesis ? 12 : 4) + (selectedCorrect ? 8 : 0));

  return {
    ...project,
    step5Metrics: {
      ...project.step5Metrics,
      selfRatio,
      aiRatio,
      skills: {
        questionDepth,
        factCheckRigor,
        multiPerspective,
        problemDecomposition,
      },
    },
  };
}

export default function App() {
  const [projects, setProjects] = useState<ThinkUpProject[]>(loadInitialProjects);
  const [activeProjectId, setActiveProjectId] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_ACTIVE);
    return saved || SEED_PROJECTS[0].id;
  });
  const [currentScreen, setCurrentScreen] = useState<AppScreen>("overview");
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEY_THEME) === "true";
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_ACTIVE, activeProjectId);
  }, [activeProjectId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_THEME, String(isDark));
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || projects[0],
    [projects, activeProjectId]
  );

  const unreadRemindersCount = useMemo(() => {
    return projects.reduce((count, p) => {
      const unverified = p.step4Claims.filter((c) => !c.verified).length;
      const unanswered = p.step2Questions.filter((q) => !q.answer.trim()).length;
      return count + (unverified > 0 ? 1 : 0) + (unanswered > 0 ? 1 : 0);
    }, 0);
  }, [projects]);

  const updateActiveProject = (updater: (proj: ThinkUpProject) => ThinkUpProject) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === activeProject.id ? updater(p) : p))
    );
  };

  const handleSelectProject = (projectId: string) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;
    setActiveProjectId(projectId);
    const stepToScreen: Record<number, AppScreen> = {
      1: "overview",
      2: "questions",
      3: "cothink",
      4: "verify",
      5: "analysis",
      6: "quiz",
    };
    setCurrentScreen(stepToScreen[target.currentStep] || "overview");
  };

  const handleCreateNewProject = () => {
    const newId = `project-${Date.now()}`;
    const newProj: ThinkUpProject = {
      id: newId,
      topic: "",
      initialIdea: "",
      ideaArchived: false,
      currentStep: 1,
      statusLabel: "撰寫想法中",
      statusTone: "primary",
      cardSummary: "尚未封存想法，等待輸入研究切角",
      updatedAt: new Date().toISOString(),
      step2Questions: [
        {
          id: `${newId}-q1`,
          question: "這個問題背後最核心的假設前提是什麼？",
          hint: "先寫下你觀察到的現象，以及這個假設在什麼情況下可能不成立。",
          answer: "",
          chips: [
            { label: "受眾限制", angle: "目標族群在實際情境中可能遇到的阻礙：" },
            { label: "成本考量", angle: "執行或時間成本是否高於預期效益？" },
            { label: "反向證據", angle: "有沒有哪些情況會直接推翻我的假設？" },
          ],
        },
      ],
      step3Summary: "記錄想法並回答步驟 2 提問後，AI 將協助你展開研究與驗證切角。",
      step3Angles: [
        {
          id: `${newId}-a1`,
          tag: "切角 A · 核心假設驗證",
          description: "先對最小規模的目標群體進行訪談或實地觀察，確認需求真實性。",
          selected: true,
        },
        {
          id: `${newId}-a2`,
          tag: "切角 B · 實務限制盤點",
          description: "盤點現行制度、法規或執行資源上的關鍵瓶頸。",
          selected: false,
        },
      ],
      step4Claims: [
        {
          id: `${newId}-c1`,
          sourceLabel: "AI 推估前提",
          claim: "完成步驟 2 與 3 的反思協作後，此處將自動列出待查核的關鍵論點。",
          verified: false,
        },
      ],
      step5Metrics: {
        selfRatio: 80,
        aiRatio: 20,
        summary: "專題剛起步，你正在建立自己的獨立觀點。",
        skills: {
          questionDepth: 70,
          factCheckRigor: 60,
          multiPerspective: 68,
          problemDecomposition: 65,
        },
      },
      step6Quiz: {
        question: "在採納任何 AI 提供的專題解法前，第一步應該先做什麼？",
        options: [
          { id: "n-1", text: "直接將 AI 產出的文字貼入專題簡報", isCorrect: false },
          { id: "n-2", text: "先核對關鍵前提與現實限制是否符合原始觀察", isCorrect: true },
          { id: "n-3", text: "請 AI 再多寫幾個類似的方案湊字數", isCorrect: false },
          { id: "n-4", text: "跳過查核直接進入問卷發放", isCorrect: false },
        ],
        selectedOptionId: null,
        correctFeedback: "保持查核習慣，才能確保 AI 是你的協作夥伴而非代筆者！",
        incorrectFeedback: "未經查核的 AI 建議可能包含脫離現實的假設喔。",
        synthesisPrompt: "哪一部分是你自己發現的，哪一部分是 AI 協助延伸的？",
        synthesisAnswer: "",
        completed: false,
        finalScore: 0,
      },
    };
    setProjects((prev) => [newProj, ...prev]);
    setActiveProjectId(newId);
    setCurrentScreen("overview");
  };

  const handleUpdateIdea = (topic: string, initialIdea: string) => {
    updateActiveProject((proj) => ({
      ...proj,
      topic,
      initialIdea,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleStartThinking = async (topic: string, initialIdea: string) => {
    const res = await fetch("/api/thinkup/socratic", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, initialIdea }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "無法生成反思提問");
    }

    const generatedQuestions = Array.isArray(data.questions)
      ? data.questions.map(
          (
            q: { question: string; hint: string; chips: Array<{ label: string; angle: string }> },
            idx: number
          ) => ({
            id: `${activeProject.id}-q-${Date.now()}-${idx}`,
            question: q.question,
            hint: q.hint,
            answer: activeProject.step2Questions[idx]?.answer || "",
            chips: Array.isArray(q.chips) ? q.chips : [],
          })
        )
      : activeProject.step2Questions;

    updateActiveProject((proj) =>
      recalculateMetrics({
        ...proj,
        topic,
        initialIdea,
        ideaArchived: true,
        currentStep: Math.max(proj.currentStep, 2) as 1 | 2 | 3 | 4 | 5 | 6,
        statusLabel: "思考提問中",
        statusTone: "primary",
        cardSummary: `待回答 ${generatedQuestions.length} 個引導提問，準備進入 AI 協作`,
        step2Questions: generatedQuestions,
        updatedAt: new Date().toISOString(),
      })
    );
  };

  const handleUpdateAnswer = (questionIndex: number, answer: string) => {
    updateActiveProject((proj) => {
      const nextQuestions = proj.step2Questions.map((q, idx) =>
        idx === questionIndex ? { ...q, answer } : q
      );
      return recalculateMetrics({
        ...proj,
        step2Questions: nextQuestions,
        updatedAt: new Date().toISOString(),
      });
    });
  };

  const handleRefreshCoThink = async () => {
    const res = await fetch("/api/thinkup/cothink", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: activeProject.topic,
        initialIdea: activeProject.initialIdea,
        reflections: activeProject.step2Questions.map((q) => ({
          question: q.question,
          answer: q.answer,
        })),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "無法更新 AI 協作建議");
    }

    const nextAngles = Array.isArray(data.angles)
      ? data.angles.map((a: { tag: string; description: string }, idx: number) => ({
          id: `angle-${Date.now()}-${idx}`,
          tag: a.tag,
          description: a.description,
          selected: idx === 0,
        }))
      : activeProject.step3Angles;

    const nextClaims = Array.isArray(data.claims)
      ? data.claims.map((c: { sourceLabel: string; claim: string }, idx: number) => ({
          id: `claim-${Date.now()}-${idx}`,
          sourceLabel: c.sourceLabel,
          claim: c.claim,
          verified: false,
        }))
      : activeProject.step4Claims;

    updateActiveProject((proj) =>
      recalculateMetrics({
        ...proj,
        currentStep: Math.max(proj.currentStep, 3) as 1 | 2 | 3 | 4 | 5 | 6,
        statusLabel: "AI 協作延伸中",
        statusTone: "primary",
        cardSummary: `AI 已根據反思提出 ${nextAngles.length} 個延伸切角與 ${nextClaims.length} 筆待查核論點`,
        step3Summary: data.summary || proj.step3Summary,
        step3Angles: nextAngles,
        step4Claims: nextClaims,
        updatedAt: new Date().toISOString(),
      })
    );
  };

  const handleToggleAngle = (angleId: string) => {
    updateActiveProject((proj) =>
      recalculateMetrics({
        ...proj,
        step3Angles: proj.step3Angles.map((a) =>
          a.id === angleId ? { ...a, selected: !a.selected } : a
        ),
      })
    );
  };

  const handleToggleClaimVerified = (claimId: string) => {
    updateActiveProject((proj) => {
      const nextClaims = proj.step4Claims.map((c) =>
        c.id === claimId ? { ...c, verified: !c.verified } : c
      );
      const pendingCount = nextClaims.filter((c) => !c.verified).length;
      return recalculateMetrics({
        ...proj,
        currentStep: Math.max(proj.currentStep, 4) as 1 | 2 | 3 | 4 | 5 | 6,
        statusLabel: pendingCount === 0 ? "已完成查核" : "待查核確認",
        statusTone: pendingCount === 0 ? "success" : "warning",
        cardSummary:
          pendingCount === 0
            ? "所有研究數據已核對原始來源，可進行分析與問答檢核"
            : `尚有 ${pendingCount} 筆研究數據需核對原始來源`,
        step4Claims: nextClaims,
        updatedAt: new Date().toISOString(),
      });
    });
  };

  const handleRequestVerifyGuide = async (claimId: string) => {
    const targetClaim = activeProject.step4Claims.find((c) => c.id === claimId);
    if (!targetClaim) return;

    const res = await fetch("/api/thinkup/verify-hint", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: activeProject.topic,
        claim: targetClaim.claim,
        sourceLabel: targetClaim.sourceLabel,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "無法取得查核指引");
    }

    updateActiveProject((proj) => ({
      ...proj,
      step4Claims: proj.step4Claims.map((c) =>
        c.id === claimId ? { ...c, aiGuide: data.guide } : c
      ),
    }));
  };

  const handleSelectQuizOption = (optionId: string) => {
    updateActiveProject((proj) =>
      recalculateMetrics({
        ...proj,
        step6Quiz: {
          ...proj.step6Quiz,
          selectedOptionId: optionId,
        },
      })
    );
  };

  const handleUpdateSynthesis = (text: string) => {
    updateActiveProject((proj) =>
      recalculateMetrics({
        ...proj,
        step6Quiz: {
          ...proj.step6Quiz,
          synthesisAnswer: text,
        },
      })
    );
  };

  const handleFinishQuiz = async () => {
    const selectedOpt = activeProject.step6Quiz.options.find(
      (o) => o.id === activeProject.step6Quiz.selectedOptionId
    );
    const res = await fetch("/api/thinkup/evaluate-synthesis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: activeProject.topic,
        initialIdea: activeProject.initialIdea,
        synthesisAnswer: activeProject.step6Quiz.synthesisAnswer,
        selectedOptionCorrect: Boolean(selectedOpt?.isCorrect),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "無法完成思辨檢核評量");
    }

    const finalScore = typeof data.finalScore === "number" ? data.finalScore : 85;
    const selfRatio = typeof data.selfRatio === "number" ? data.selfRatio : activeProject.step5Metrics.selfRatio;

    updateActiveProject((proj) => ({
      ...proj,
      currentStep: 6,
      statusLabel: `問答檢核 ${finalScore}%`,
      statusTone: "success",
      cardSummary: "已完成思考分析與獨立理解檢核",
      step5Metrics: {
        ...proj.step5Metrics,
        selfRatio,
        aiRatio: 100 - selfRatio,
      },
      step6Quiz: {
        ...proj.step6Quiz,
        completed: true,
        finalScore,
        evaluationFeedback: data.feedback,
      },
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleRegenerateQuiz = async () => {
    const res = await fetch("/api/thinkup/generate-quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: activeProject.topic,
        initialIdea: activeProject.initialIdea,
        claims: activeProject.step4Claims.map((c) => c.claim),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "無法產生新題目");
    }

    const nextOptions = Array.isArray(data.options)
      ? data.options.map((o: { text: string; isCorrect: boolean }, idx: number) => ({
          id: `gen-opt-${Date.now()}-${idx}`,
          text: o.text,
          isCorrect: Boolean(o.isCorrect),
        }))
      : activeProject.step6Quiz.options;

    updateActiveProject((proj) => ({
      ...proj,
      step6Quiz: {
        ...proj.step6Quiz,
        question: data.question || proj.step6Quiz.question,
        options: nextOptions,
        selectedOptionId: null,
        correctFeedback: data.correctFeedback || proj.step6Quiz.correctFeedback,
        incorrectFeedback: data.incorrectFeedback || proj.step6Quiz.incorrectFeedback,
        completed: false,
      },
    }));
  };

  const handleResetDemoData = () => {
    setProjects(SEED_PROJECTS);
    setActiveProjectId(SEED_PROJECTS[0].id);
    setCurrentScreen("overview");
  };

  const handleJumpToProject = (projectId: string, screen: AppScreen) => {
    setActiveProjectId(projectId);
    setCurrentScreen(screen);
  };

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Desktop: Clean 2-column workspace | Mobile: Faithful max-w-md Stitch frame */}
      <div className="max-w-md lg:max-w-5xl mx-auto lg:px-6 lg:py-6 lg:grid lg:grid-cols-[290px_1fr] lg:gap-8 relative">
        <DesktopSidebar
          currentScreen={currentScreen}
          projects={projects}
          activeProjectId={activeProject.id}
          unreadRemindersCount={unreadRemindersCount}
          onNavigate={setCurrentScreen}
          onSelectProject={handleSelectProject}
          onCreateNewProject={handleCreateNewProject}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
        />

        <div className="min-w-0 lg:max-w-2xl lg:w-full">
          {currentScreen === "overview" && (
            <OverviewScreen
              project={activeProject}
              allProjects={projects}
              unreadRemindersCount={unreadRemindersCount}
              onUpdateIdea={handleUpdateIdea}
              onStartThinking={handleStartThinking}
              onSelectProject={handleSelectProject}
              onCreateNewProject={handleCreateNewProject}
              onNavigate={setCurrentScreen}
              onOpenNotifications={() => setIsNotificationsOpen(true)}
            />
          )}

          {(currentScreen === "questions" || currentScreen === "cothink") && (
            <QuestionsCoThinkScreen
              project={activeProject}
              focusSection={currentScreen}
              onBack={() => setCurrentScreen("overview")}
              onUpdateAnswer={handleUpdateAnswer}
              onRefreshCoThink={handleRefreshCoThink}
              onToggleAngle={handleToggleAngle}
              onNavigate={setCurrentScreen}
            />
          )}

          {(currentScreen === "verify" || currentScreen === "analysis") && (
            <VerifyAnalysisScreen
              project={activeProject}
              focusSection={currentScreen}
              onBack={() => setCurrentScreen("questions")}
              onToggleClaimVerified={handleToggleClaimVerified}
              onRequestVerifyGuide={handleRequestVerifyGuide}
              onNavigate={setCurrentScreen}
            />
          )}

          {currentScreen === "quiz" && (
            <QuizScreen
              project={activeProject}
              onBack={() => setCurrentScreen("analysis")}
              onSelectOption={handleSelectQuizOption}
              onUpdateSynthesis={handleUpdateSynthesis}
              onFinishQuiz={handleFinishQuiz}
              onRegenerateQuiz={handleRegenerateQuiz}
              onNavigate={setCurrentScreen}
            />
          )}
        </div>

        <BottomNav currentScreen={currentScreen} onNavigate={setCurrentScreen} />
      </div>

      <NotificationsModal
        isOpen={isNotificationsOpen}
        isDark={isDark}
        projects={projects}
        onClose={() => setIsNotificationsOpen(false)}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onResetDemoData={handleResetDemoData}
        onJumpToProject={handleJumpToProject}
      />
    </div>
  );
}
