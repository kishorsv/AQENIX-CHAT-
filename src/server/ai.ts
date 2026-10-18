import { GoogleGenAI, GenerateVideosOperation } from "@google/genai";
import OpenAI from "openai";

export interface ChatMessageContext {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface StreamCallbacks {
  onChunk: (chunk: string) => void;
  onDone: (fullText: string, metadata: Record<string, any>) => void;
  onError: (error: any) => void;
}

export class AIService {
  private geminiClient: GoogleGenAI | null = null;
  private openaiClient: OpenAI | null = null;

  public getGeminiClient(): GoogleGenAI {
    if (!this.geminiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey === "your-gemini-api-key-here") {
        throw new Error("GEMINI_API_KEY environment variable is not configured. Please set a valid key in your environment.");
      }
      this.geminiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return this.geminiClient;
  }

  public getOpenAIClient(): OpenAI {
    if (!this.openaiClient) {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey || apiKey === "your-openai-api-key-here") {
        throw new Error("OPENAI_API_KEY environment variable is not configured. Please set a valid key in your environment.");
      }
      this.openaiClient = new OpenAI({
        apiKey: apiKey,
      });
    }
    return this.openaiClient;
  }

  public getAvailableProvider(): "openai" | "gemini" | "none" {
    const openaiKey = process.env.OPENAI_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;
    const preferred = process.env.AI_PROVIDER?.toLowerCase();

    const hasOpenAI = Boolean(openaiKey && openaiKey !== "your-openai-api-key-here");
    const hasGemini = Boolean(geminiKey && geminiKey !== "MY_GEMINI_API_KEY" && geminiKey !== "your-gemini-api-key-here");

    if (preferred === "openai" && hasOpenAI) return "openai";
    if (preferred === "gemini" && hasGemini) return "gemini";

    // Auto resolution: if OpenAI is configured, prefer it per user prompt instruction; else Gemini
    if (hasOpenAI) return "openai";
    if (hasGemini) return "gemini";
    return "none";
  }

  public getStatus() {
    const openaiKey = process.env.OPENAI_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;
    const hasOpenAI = Boolean(openaiKey && openaiKey !== "your-openai-api-key-here");
    const hasGemini = Boolean(geminiKey && geminiKey !== "MY_GEMINI_API_KEY" && geminiKey !== "your-gemini-api-key-here");

    const activeProvider = this.getAvailableProvider();
    const activeModel =
      activeProvider === "openai"
        ? process.env.OPENAI_MODEL || "gpt-4o-mini"
        : activeProvider === "gemini"
        ? process.env.GEMINI_MODEL || "gemini-3.8-flash"
        : "None Configured";

    return {
      activeProvider,
      activeModel,
      providers: {
        openai: {
          configured: hasOpenAI,
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        },
        gemini: {
          configured: hasGemini,
          model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
        },
      },
    };
  }

  /**
   * Stream response from AI provider with multi-turn history.
   */
  public async streamChat(
    history: ChatMessageContext[],
    userPrompt: string,
    callbacks: StreamCallbacks,
    options: {
      provider?: "openai" | "gemini" | "auto";
      model?: string;
      systemInstruction?: string;
    } = {}
  ): Promise<void> {
    const targetProvider =
      options.provider && options.provider !== "auto"
        ? options.provider
        : this.getAvailableProvider();

    if (targetProvider === "none") {
      throw new Error(
        "No AI provider credentials configured. Please set OPENAI_API_KEY or GEMINI_API_KEY in your environment variables."
      );
    }

    const systemPrompt =
      options.systemInstruction ||
      "You are AYQENIX Chat AI, an advanced, highly intelligent global communication assistant. " +
        "You provide accurate, well-structured, professional, and clear answers. " +
        "Use markdown formatting, concise bullet points, and code blocks where helpful. " +
        "You maintain conversation context across multiple turns.";

    if (targetProvider === "openai") {
      await this.streamOpenAI(history, userPrompt, systemPrompt, options.model, callbacks);
    } else {
      await this.streamGemini(history, userPrompt, systemPrompt, options.model, callbacks);
    }
  }

  private async streamOpenAI(
    history: ChatMessageContext[],
    userPrompt: string,
    systemPrompt: string,
    modelName: string | undefined,
    callbacks: StreamCallbacks
  ): Promise<void> {
    const client = this.getOpenAIClient();
    const model = modelName || process.env.OPENAI_MODEL || "gpt-4o-mini";

    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: "system", content: systemPrompt },
      ...history.map((m) => ({
        role: m.role as "user" | "assistant" | "system",
        content: m.content,
      })),
      { role: "user", content: userPrompt },
    ];

    const stream = await client.chat.completions.create({
      model,
      messages,
      stream: true,
    });

    let fullText = "";
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content || "";
      if (delta) {
        fullText += delta;
        callbacks.onChunk(delta);
      }
    }

    callbacks.onDone(fullText, {
      provider: "openai",
      model,
      timestamp: new Date().toISOString(),
    });
  }

  private async streamGemini(
    history: ChatMessageContext[],
    userPrompt: string,
    systemPrompt: string,
    modelName: string | undefined,
    callbacks: StreamCallbacks
  ): Promise<void> {
    const client = this.getGeminiClient();
    const primaryModel = modelName || process.env.GEMINI_MODEL || "gemini-3.8-flash";
    const modelsToTry = [primaryModel, "gemini-flash-latest", "gemini-3.1-flash-lite"];

    // Format multi-turn history for Gemini SDK
    const contents: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];

    for (const msg of history) {
      contents.push({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      });
    }

    // Add current user prompt
    contents.push({
      role: "user",
      parts: [{ text: userPrompt }],
    });

    let lastError: any = null;
    const tried = new Set<string>();

    for (const model of modelsToTry) {
      if (tried.has(model)) continue;
      tried.add(model);

      try {
        const responseStream = await client.models.generateContentStream({
          model,
          contents,
          config: {
            systemInstruction: systemPrompt,
          },
        });

        let fullText = "";
        for await (const chunk of responseStream) {
          const text = chunk.text || "";
          if (text) {
            fullText += text;
            callbacks.onChunk(text);
          }
        }

        callbacks.onDone(fullText, {
          provider: "gemini",
          model,
          timestamp: new Date().toISOString(),
        });
        return;
      } catch (err: any) {
        lastError = err;
        const msg = String(err?.message || err);
        if (msg.includes("503") || msg.includes("high demand") || msg.includes("UNAVAILABLE") || msg.includes("resource exhausted") || msg.includes("429")) {
          console.warn(`Model ${model} unavailable due to spike/quota, trying next fallback model...`);
          continue;
        }
        throw err;
      }
    }

    throw lastError;
  }

  /**
   * Generates a concise title (3-6 words) for a conversation based on the initial message.
   */
  public async generateConversationTitle(firstMessage: string): Promise<string> {
    try {
      const provider = this.getAvailableProvider();
      if (provider === "none") {
        return firstMessage.slice(0, 32).trim() + (firstMessage.length > 32 ? "..." : "");
      }

      const prompt = `Generate a very brief, punchy title (3 to 6 words maximum, no punctuation, no quotes, no markdown) summarizing this topic:\n"${firstMessage.slice(0, 500)}"`;

      if (provider === "openai") {
        const client = this.getOpenAIClient();
        const res = await client.chat.completions.create({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 20,
        });
        const title = res.choices[0]?.message?.content?.trim().replace(/["']/g, "");
        return title || firstMessage.slice(0, 32);
      } else {
        const client = this.getGeminiClient();
        const res = await client.models.generateContent({
          model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
          contents: prompt,
        });
        const title = res.text?.trim().replace(/["']/g, "");
        return title || firstMessage.slice(0, 32);
      }
    } catch {
      return firstMessage.slice(0, 32).trim() + (firstMessage.length > 32 ? "..." : "");
    }
  }

  /**
   * Generates AI-powered quick replies based on the last message in a conversation.
   */
  public async generateQuickReplies(
    lastMessage: string,
    senderName?: string,
    threadContext?: string[]
  ): Promise<Array<{ text: string; category: "affirmative" | "professional" | "question" | "action" | "friendly"; emoji?: string }>> {
    const fallbackReplies = this.getFallbackQuickReplies(lastMessage);
    try {
      const provider = this.getAvailableProvider();
      if (provider === "none") {
        return fallbackReplies;
      }

      const prompt = `You are an AI assistant generating smart 'Quick Reply' suggested responses for a messaging chat.
The user is viewing the last message in the thread:
Sender: "${senderName || "Contact"}"
Message: "${(lastMessage || "").slice(0, 500)}"
${threadContext && threadContext.length > 0 ? `Recent context:\n${threadContext.slice(-3).join("\n")}` : ""}

Task: Generate exactly 5 distinct, natural, human-like quick reply suggestions that a user would realistically tap to reply.
Include a variety of tones:
1. Affirmative / agreement / acknowledgement (category: "affirmative")
2. Polite / professional confirmation (category: "professional")
3. Follow-up inquiry or clarifying question (category: "question")
4. Action-oriented / next steps (category: "action")
5. Warm / friendly casual reply (category: "friendly")

Return strictly a valid JSON array of objects with keys: "text" (string, max 15 words), "category" ("affirmative" | "professional" | "question" | "action" | "friendly"), "emoji" (1 suitable emoji string).
Do NOT include markdown formatting or backticks. Return raw JSON array only.`;

      let rawOutput = "";
      if (provider === "openai") {
        const client = this.getOpenAIClient();
        const res = await client.chat.completions.create({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7,
        });
        rawOutput = res.choices[0]?.message?.content || "";
      } else {
        const client = this.getGeminiClient();
        const fallbackModels = [
          process.env.GEMINI_MODEL || "gemini-3.8-flash",
          "gemini-flash-latest",
          "gemini-3.1-flash-lite",
        ];
        for (const model of fallbackModels) {
          try {
            const res = await client.models.generateContent({
              model,
              contents: prompt,
            });
            rawOutput = res.text || "";
            if (rawOutput) break;
          } catch (err: any) {
            console.warn(`Quick reply model ${model} failed, trying next fallback...`);
          }
        }
      }

      const cleaned = rawOutput.replace(/```json/gi, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item, idx) => ({
          text: typeof item.text === "string" ? item.text.trim() : `Reply ${idx + 1}`,
          category: ["affirmative", "professional", "question", "action", "friendly"].includes(item.category)
            ? item.category
            : "affirmative",
          emoji: item.emoji || "💬",
        }));
      }
      return fallbackReplies;
    } catch (err) {
      console.warn("AI quick replies generation error, using rule-based fallbacks:", err);
      return fallbackReplies;
    }
  }

  private getFallbackQuickReplies(lastMessage: string): Array<{ text: string; category: "affirmative" | "professional" | "question" | "action" | "friendly"; emoji: string }> {
    const text = (lastMessage || "").toLowerCase();
    if (text.includes("?") || text.includes("when") || text.includes("time") || text.includes("can you") || text.includes("schedule")) {
      return [
        { text: "Yes, absolutely! Let's do that 👍", category: "affirmative", emoji: "👍" },
        { text: "I'll check my schedule and confirm shortly 📅", category: "professional", emoji: "📅" },
        { text: "Could you share a few more details first?", category: "question", emoji: "❓" },
        { text: "On it right now! ⚡", category: "action", emoji: "⚡" },
        { text: "Sounds great to me, count me in! 😊", category: "friendly", emoji: "😊" },
      ];
    }
    if (text.includes("thank") || text.includes("great") || text.includes("awesome") || text.includes("perfect")) {
      return [
        { text: "You're very welcome! Glad to help 😊", category: "friendly", emoji: "😊" },
        { text: "Anytime! Let me know if you need anything else.", category: "professional", emoji: "💼" },
        { text: "Always happy to collaborate! 🚀", category: "affirmative", emoji: "🚀" },
        { text: "What should we tackle next?", category: "question", emoji: "❓" },
        { text: "Talk soon! 👍", category: "action", emoji: "👍" },
      ];
    }
    if (text.includes("hello") || text.includes("hi") || text.includes("hey")) {
      return [
        { text: "Hey! How can I help you today? 👋", category: "friendly", emoji: "👋" },
        { text: "Hi there! Hope you're having a productive day.", category: "professional", emoji: "💼" },
        { text: "Hey! What's the latest update?", category: "question", emoji: "❓" },
        { text: "Ready whenever you are! ⚡", category: "action", emoji: "⚡" },
        { text: "Good to hear from you! 😊", category: "affirmative", emoji: "😊" },
      ];
    }
    return [
      { text: "Sounds good, thanks for confirming! 👍", category: "affirmative", emoji: "👍" },
      { text: "Understood. I'll review and follow up shortly.", category: "professional", emoji: "💼" },
      { text: "Could you elaborate a bit more on that?", category: "question", emoji: "❓" },
      { text: "Looking into this right away! ⚡", category: "action", emoji: "⚡" },
      { text: "Thanks for the update! Have a great day 😊", category: "friendly", emoji: "😊" },
    ];
  }

  /**
   * Veo 3 Video Generation using veo-3.1-fast-generate-preview
   */
  public async generateVideo(
    prompt: string,
    aspectRatio: "16:9" | "9:16" = "16:9"
  ): Promise<{ operationName: string }> {
    const client = this.getGeminiClient();
    const operation = await client.models.generateVideos({
      model: "veo-3.1-fast-generate-preview",
      prompt,
      config: {
        numberOfVideos: 1,
        resolution: "720p",
        aspectRatio,
      },
    });

    if (!operation.name) {
      throw new Error("Video generation operation did not return a valid operation name.");
    }

    return { operationName: operation.name };
  }

  public async getVideoStatus(operationName: string): Promise<{
    done?: boolean;
    error?: any;
    hasVideo?: boolean;
  }> {
    const client = this.getGeminiClient();
    const op = new GenerateVideosOperation();
    op.name = operationName;
    const updated = await client.operations.getVideosOperation({ operation: op });
    const hasVideo = Boolean(updated.response?.generatedVideos?.[0]?.video?.uri);

    return {
      done: updated.done,
      error: updated.error,
      hasVideo,
    };
  }

  public async getVideoUri(operationName: string): Promise<{ uri: string; apiKey: string }> {
    const client = this.getGeminiClient();
    const op = new GenerateVideosOperation();
    op.name = operationName;
    const updated = await client.operations.getVideosOperation({ operation: op });
    const uri = updated.response?.generatedVideos?.[0]?.video?.uri;
    if (!uri) {
      throw new Error("Video download URI is not available yet. Generation may still be processing.");
    }
    const apiKey = process.env.GEMINI_API_KEY || "";
    return { uri, apiKey };
  }
}

export const aiService = new AIService();
