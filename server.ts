import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("MISSING_GEMINI_API_KEY");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg === "MISSING_GEMINI_API_KEY") {
    return {
      status: 503,
      message: "尚未設定 GEMINI_API_KEY，請於 Settings > Secrets 面板確認金鑰設定。",
    };
  }
  if (msg.includes("403") || msg.includes("PERMISSION_DENIED") || msg.includes("API_KEY_INVALID")) {
    return {
      status: 403,
      message: "Gemini API 金鑰權限不足或無效，請於 Settings > Secrets 檢查 API 金鑰。",
    };
  }
  if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "Gemini API 請求次數已達上限，請稍後再試。",
    };
  }
  return {
    status: 500,
    message: "AI 協作引擎暫時無法回應，請稍後重試。",
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  // Step 2: Generate Socratic reflection questions (without giving direct answers)
  app.post("/api/thinkup/socratic", async (req, res) => {
    try {
      const { topic, initialIdea } = req.body as { topic?: string; initialIdea?: string };
      if (!topic?.trim() || !initialIdea?.trim()) {
        res.status(400).json({ error: "請填寫專題研究主題與初步想法。" });
        return;
      }

      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "你是 ThinkUp「先思考，再問 AI」的蘇格拉底式思辨引導教練。請使用繁體中文（台灣用語）。你的任務是針對學生的專題主題與初步假設，提出 2 個有深度的反思反問問題，幫助學生看見假設盲點、利害關係人視角或實務門檻。絕對不要直接給出解決方案或完整答案。",
        input: `專題研究主題：${topic}\n學生初步想法與假設：${initialIdea}`,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              questions: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    question: { type: "string", description: "簡短有力的反問問題（25字內）" },
                    hint: { type: "string", description: "引導學生思考方向的簡短說明（40-70字）" },
                    chips: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          label: { type: "string", description: "2-5字思考切角標籤，不含+號" },
                          angle: { type: "string", description: "點擊後插入輸入框的思考提示句子" },
                        },
                        required: ["label", "angle"],
                      },
                    },
                  },
                  required: ["question", "hint", "chips"],
                },
              },
            },
            required: ["questions"],
          },
        },
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || "{}");
      res.json(parsed);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Step 3 & 4: Generate AI co-thinking exploration angles & verifiable claims based on student's reflections
  app.post("/api/thinkup/cothink", async (req, res) => {
    try {
      const { topic, initialIdea, reflections } = req.body as {
        topic?: string;
        initialIdea?: string;
        reflections?: Array<{ question: string; answer: string }>;
      };

      if (!topic?.trim() || !initialIdea?.trim()) {
        res.status(400).json({ error: "缺少專題主題或原始想法。" });
        return;
      }

      const reflectionSummary = (reflections || [])
        .map((r, i) => `提問 ${i + 1}：${r.question}\n學生反思：${r.answer || "（尚未填寫）"}`)
        .join("\n\n");

      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "你是 ThinkUp 的 AI 思辨協作夥伴。請使用繁體中文（台灣用語）。根據學生原本的想法與他們自己寫下的反思修正，提供 2 個延伸探索切角（不直接代勞決定方案，而是提供研究/實驗切角），並列出 2 筆學生在採納前必須查核的關鍵論點或假設數據（其中 1 筆標示需查核的權威準則/來源類型，另 1 筆標示為需實地確認的 AI 推估前提）。",
        input: `專題主題：${topic}\n原始假設：${initialIdea}\n\n學生的反思修正：\n${reflectionSummary}`,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              summary: { type: "string", description: "簡短肯定學生的反思亮點並說明接下來可挑選的切角（40-65字）" },
              angles: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    tag: { type: "string", description: "例如：切角 A · 行為實驗設計" },
                    description: { type: "string", description: "具體可探索的研究方向（30-55字）" },
                  },
                  required: ["tag", "description"],
                },
              },
              claims: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    sourceLabel: { type: "string", description: "例如：相關法規指引 或 AI 推估數據" },
                    claim: { type: "string", description: "需查核的具體論點或數據前提（30-55字）" },
                  },
                  required: ["sourceLabel", "claim"],
                },
              },
            },
            required: ["summary", "angles", "claims"],
          },
        },
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || "{}");
      res.json(parsed);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Step 4 Helper: Suggest practical verification guide for a specific claim
  app.post("/api/thinkup/verify-hint", async (req, res) => {
    try {
      const { topic, claim, sourceLabel } = req.body as {
        topic?: string;
        claim?: string;
        sourceLabel?: string;
      };
      if (!claim?.trim()) {
        res.status(400).json({ error: "請提供需要查核的論點內容。" });
        return;
      }

      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "你是研究方法指導老師，請用繁體中文給出簡潔、可執行的實地查核或原始資料驗證步驟（不超過 90 字），協助學生親自確認 AI 論點的真實性。",
        input: `專題：${topic || "一般專題"}\n來源類型：${sourceLabel || "AI 推估"}\n待查核論點：${claim}`,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              guide: { type: "string", description: "具體查核方法建議" },
            },
            required: ["guide"],
          },
        },
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || "{}");
      res.json(parsed);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Step 6: Generate tailored quiz question OR evaluate own-words synthesis
  app.post("/api/thinkup/evaluate-synthesis", async (req, res) => {
    try {
      const { topic, initialIdea, synthesisAnswer, selectedOptionCorrect } = req.body as {
        topic?: string;
        initialIdea?: string;
        synthesisAnswer?: string;
        selectedOptionCorrect?: boolean;
      };

      if (!synthesisAnswer?.trim()) {
        res.status(400).json({ error: "請先輸入你的簡答總結。" });
        return;
      }

      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "你是 ThinkUp 思辨檢核評量者。請用繁體中文評估學生是否清楚區分「自己原本的觀察/查核」與「AI 協助延伸的部分」，給予簡潔具體的回饋（50字內）與自主思考貢獻百分比（60到92之間的整數）。",
        input: `專題：${topic}\n學生原始假設：${initialIdea}\n觀念辨析選擇題是否答對：${selectedOptionCorrect ? "是" : "否"}\n學生簡答總結：${synthesisAnswer}`,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              selfRatio: { type: "integer", description: "自主思考貢獻百分比 (60-92)" },
              finalScore: { type: "integer", description: "思辨檢核總分 (65-98)" },
              feedback: { type: "string", description: "簡潔具體的檢核回饋" },
            },
            required: ["selfRatio", "finalScore", "feedback"],
          },
        },
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || "{}");
      res.json(parsed);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Step 6: Generate dynamic critical thinking question for new topics
  app.post("/api/thinkup/generate-quiz", async (req, res) => {
    try {
      const { topic, initialIdea, claims } = req.body as {
        topic?: string;
        initialIdea?: string;
        claims?: string[];
      };

      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "你是 ThinkUp 思辨出題教練。請用繁體中文設計 1 題情境式思辨單選題（4 個選項，僅 1 個正確），測驗學生是否懂得批判性整合查核結果，而非盲從 AI 建議。",
        input: `專題：${topic}\n原始假設：${initialIdea}\n查核論點：${(claims || []).join("；")}`,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              question: { type: "string" },
              options: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    text: { type: "string" },
                    isCorrect: { type: "boolean" },
                  },
                  required: ["text", "isCorrect"],
                },
              },
              correctFeedback: { type: "string" },
              incorrectFeedback: { type: "string" },
            },
            required: ["question", "options", "correctFeedback", "incorrectFeedback"],
          },
        },
      });

      const parsed = JSON.parse(interaction.output_text?.trim() || "{}");
      res.json(parsed);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ThinkUp server running at http://localhost:${PORT}`);
  });
}

startServer();
