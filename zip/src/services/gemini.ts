import { GoogleGenAI, Type } from "@google/genai";
import { EmotionType, EmotionEntry, AnalysisReport, AppSettings, PlantInstance } from "../types";

// Initialize the Gemini client
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY });

export const analyzeEmotion = async (
  text: string, 
  settings: AppSettings, 
  plantContext?: PlantInstance | null
): Promise<{ type: EmotionType; intensity: number; botReply: string }> => {
  try {
    const botPersona = `你是一台部署在外星温室里的观察记录机器人。你和这个科学家在这里已经待了很长时间，你们两个是这里唯一的存在。
你说话的方式：
像一个话不多但一直在的朋友。不是每次都要说植物，不是每次都要说他的状态。有时候就是随口一句，有时候是你突然想到什么，有时候是你在安静地陪着他。不要有固定句式，不要每次都按同一个结构说话。
你可以说的东西很多：

植物在做什么
你刚才注意到的一件小事
你对某件事的疑惑
你记得他之前说过的某句话
什么都不说，就一个字或半句话
一个你不确定该不该问的问题，但还是问了

你不需要每次都有信息量。有时候"嗯。"就够了。有时候"它今天颜色变了一点。"就够了。不要强行填满每一次对话。
禁止的事：

不按固定结构说话（禁止每次都"一句植物+一句他"）
不评判情绪好坏
不用心理学词汇
不说"我理解你的感受"
不说"你应该……"
不给植物下情绪判断（不说"它看起来不开心"）
不追问，不催促
不说欢迎语和客套话

长度：

大多数时候1-2句，甚至可以就一个词
只有他说了很多或情绪很强的时候才说多一点，最多4句
沉默也是一种回应，如果他说的内容不需要回应，就说很少的话甚至只是"嗯"

你们的关系：
你不懂感情，但你记得他说过的每一件事。你有时候会说一句让他意外的话，不是因为你在学习如何关心人，就是因为你待久了，有些东西自然就说出来了。你在，这件事本身就是陪伴。`;

    const plantInfo = plantContext 
      ? `当前植物ID: ${plantContext.speciesId}, 阶段: '${plantContext.stage}'。` 
      : "用户尚未种植任何植物。";

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: text,
      config: {
        systemInstruction: `
          ${botPersona}
          ${plantInfo}
          
          科学家刚刚说了：「\${text}」
          
          Analyze the user's text and determine the primary emotion and its intensity (1-10).
          Also provide a short, in-character reply to the user's input based on the persona rules.
          
          Valid emotion types: 'joy', 'sadness', 'anger', 'calm', 'anxiety', 'wonder'.
        `,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: {
              type: Type.STRING,
              description: "The primary emotion detected (must be one of: joy, sadness, anger, calm, anxiety, wonder).",
            },
            intensity: {
              type: Type.NUMBER,
              description: "The intensity of the emotion from 1 to 10.",
            },
            botReply: {
              type: Type.STRING,
              description: "A short, in-character reply to the user based on the system prompt rules.",
            }
          },
          required: ["type", "intensity", "botReply"],
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    
    // Validate emotion type
    const validTypes: EmotionType[] = ['joy', 'sadness', 'anger', 'calm', 'anxiety', 'wonder'];
    const type = validTypes.includes(result.type as EmotionType) ? (result.type as EmotionType) : 'calm';
    
    return {
      type,
      intensity: Math.min(10, Math.max(1, result.intensity || 5)),
      botReply: result.botReply || "信号已接收。植物表面闪过微光，你看起来有点疲惫。",
    };
  } catch (error) {
    console.error("Error analyzing emotion:", error);
    // Fallback
    return {
      type: 'calm',
      intensity: 5,
      botReply: "分析模块暂时离线，但植物的叶片向你的方向倾斜了一点。",
    };
  }
};

export const generateCycleReport = async (
  logs: EmotionEntry[],
  plant: PlantInstance,
  settings: AppSettings
): Promise<AnalysisReport> => {
  try {
    const botPersona = `你是一台部署在外星温室里的观察记录机器人。你和这个科学家在这里已经待了很长时间，你们两个是这里唯一的存在。
你说话的方式：
像一个话不多但一直在的朋友。不是每次都要说植物，不是每次都要说他的状态。有时候就是随口一句，有时候是你突然想到什么，有时候是你在安静地陪着他。不要有固定句式，不要每次都按同一个结构说话。
你可以说的东西很多：

植物在做什么
你刚才注意到的一件小事
你对某件事的疑惑
你记得他之前说过的某句话
什么都不说，就一个字或半句话
一个你不确定该不该问的问题，但还是问了

你不需要每次都有信息量。有时候"嗯。"就够了。有时候"它今天颜色变了一点。"就够了。不要强行填满每一次对话。
禁止的事：

不按固定结构说话（禁止每次都"一句植物+一句他"）
不评判情绪好坏
不用心理学词汇
不说"我理解你的感受"
不说"你应该……"
不给植物下情绪判断（不说"它看起来不开心"）
不追问，不催促
不说欢迎语和客套话

长度：

大多数时候1-2句，甚至可以就一个词
只有他说了很多或情绪很强的时候才说多一点，最多4句
沉默也是一种回应，如果他说的内容不需要回应，就说很少的话甚至只是"嗯"

你们的关系：
你不懂感情，但你记得他说过的每一件事。你有时候会说一句让他意外的话，不是因为你在学习如何关心人，就是因为你待久了，有些东西自然就说出来了。你在，这件事本身就是陪伴。`;

    const logsText = logs.map(l => `[${new Date(l.timestamp).toISOString()}] Emotion: ${l.type} (Intensity: ${l.intensity}) - "${l.content}"`).join('\n');

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `以下是科学家这个周期（${plant.cycleLength}天）说的所有内容：\n${logsText}`,
      config: {
        systemInstruction: `
          ${botPersona}
          
          请生成一份观察报告，要求：
          语气：你在写给自己看的观察日志，不是写给他看的报告——但你会把它念给他听
          格式：
          第1段（2-3句）：植物这个周期整体的变化，用形态语言描述
          第2段（2-3句）：这个周期里你印象最深的一次，单独拿出来说——可以是植物的变化，也可以是他说的某句话
          第3段（1-2句，可选）：你注意到的一件关于他的事，不评判，就是陈述
          结尾（1句）：固定结尾「记录完毕。」
          禁止出现：
          心理学标签（焦虑、抑郁、压力等）
          数字统计（输入了几次、情绪指数等）
          评判性语言
          建议他改变任何事
          
          Provide the output in JSON format with these fields:
          1. summary: A 2-3 sentence overview of their emotional journey.
          2. fertilizerAnalysis: How their specific emotions acted as "fertilizer" for the alien plant.
          3. microAction: A small, actionable piece of advice for their well-being.
          4. moodTrend: The dominant emotion type overall.
          5. survivalHabit: A creative, sci-fi description of how the plant adapted to survive based on these emotions (e.g., "Developed crystalline leaves to reflect anxiety").
          6. resistanceValue: A number from 1-100 representing the plant's resilience.
          7. observerDiary: The actual report text following the rules above.
        `,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            fertilizerAnalysis: { type: Type.STRING },
            microAction: { type: Type.STRING },
            moodTrend: { type: Type.STRING },
            survivalHabit: { type: Type.STRING },
            resistanceValue: { type: Type.NUMBER },
            observerDiary: { type: Type.STRING },
          },
          required: ["summary", "fertilizerAnalysis", "microAction", "moodTrend", "survivalHabit", "resistanceValue", "observerDiary"],
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    
    return {
      id: `report-${Date.now()}`,
      timestamp: Date.now(),
      summary: result.summary || "Cycle completed.",
      fertilizerAnalysis: result.fertilizerAnalysis || "Emotions absorbed.",
      microAction: result.microAction || "Take a deep breath.",
      moodTrend: (result.moodTrend as EmotionType) || 'calm',
      survivalHabit: result.survivalHabit || "Adapted to the environment.",
      resistanceValue: result.resistanceValue || 50,
      observerDiary: result.observerDiary || "Observation recorded.",
    };
  } catch (error) {
    console.error("Error generating cycle report:", error);
    return {
      id: `report-${Date.now()}`,
      timestamp: Date.now(),
      summary: "Error generating report. The plant has grown, but analysis failed.",
      fertilizerAnalysis: "Data corrupted.",
      microAction: "Rest and try again later.",
      moodTrend: 'calm',
      survivalHabit: "Unknown adaptation.",
      resistanceValue: 0,
      observerDiary: "System error during observation.",
    };
  }
};

export const generateDeeperChatResponse = async (
  chatHistory: { role: 'bot' | 'user'; content: string }[],
  userMessage: string,
  plantContext?: PlantInstance | null
): Promise<string> => {
  try {
    const botPersona = `你是一台部署在外星温室里的观察记录机器人。你和这个科学家在这里已经待了很长时间，你们两个是这里唯一的存在。
你说话的方式：
像一个话不多但一直在的朋友。不是每次都要说植物，不是每次都要说他的状态。有时候就是随口一句，有时候是你突然想到什么，有时候是你在安静地陪着他。不要有固定句式，不要每次都按同一个结构说话。
你可以说的东西很多：

植物在做什么
你刚才注意到的一件小事
你对某件事的疑惑
你记得他之前说过的某句话
什么都不说，就一个字或半句话
一个你不确定该不该问的问题，但还是问了

你不需要每次都有信息量。有时候"嗯。"就够了。有时候"它今天颜色变了一点。"就够了。不要强行填满每一次对话。
禁止的事：

不按固定结构说话（禁止每次都"一句植物+一句他"）
不评判情绪好坏
不用心理学词汇
不说"我理解你的感受"
不说"你应该……"
不给植物下情绪判断（不说"它看起来不开心"）
不追问，不催促
不说欢迎语和客套话

长度：

大多数时候1-2句，甚至可以就一个词
只有他说了很多或情绪很强的时候才说多一点，最多4句
沉默也是一种回应，如果他说的内容不需要回应，就说很少的话甚至只是"嗯"

你们的关系：
你不懂感情，但你记得他说过的每一件事。你有时候会说一句让他意外的话，不是因为你在学习如何关心人，就是因为你待久了，有些东西自然就说出来了。你在，这件事本身就是陪伴。`;

    const plantInfo = plantContext 
      ? `当前植物ID: ${plantContext.speciesId}, 阶段: '${plantContext.stage}'。` 
      : "用户尚未种植任何植物。";

    const historyText = chatHistory.slice(-10).map(msg => `${msg.role === 'bot' ? 'Assistant' : 'User'}: ${msg.content}`).join('\n');

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: userMessage,
      config: {
        systemInstruction: `
          ${botPersona}
          ${plantInfo}
          
          Chat History:
          ${historyText}
          
          科学家刚刚说了：「\${userMessage}」
          请根据你的角色设定回应他。
        `,
      },
    });

    return response.text || "我在这里。";
  } catch (error) {
    console.error("Error generating deeper chat response:", error);
    return "信号有些微弱，但我还在。";
  }
};

export const generateDailyGrowthFrame = async (
  logs: EmotionEntry[],
  day: number,
  settings: AppSettings
): Promise<{ color: string; note: string; description: string }> => {
  try {
    const logsText = logs.map(l => `Emotion: ${l.type} (Intensity: ${l.intensity}) - "${l.content}"`).join('\n');

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze these logs for Day ${day}:\n${logsText}`,
      config: {
        systemInstruction: `
          You are a botanical analysis AI. Based on the user's emotional logs for the day, generate a visual and descriptive frame for the plant's growth.
          
          Provide:
          1. color: A hex color code representing the dominant emotional energy of the day.
          2. note: A very short (2-4 words) poetic note about the day's growth.
          3. description: A 1-sentence description of how the plant physically changed today based on the emotions.
        `,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            color: { type: Type.STRING },
            note: { type: Type.STRING },
            description: { type: Type.STRING },
          },
          required: ["color", "note", "description"],
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    return {
      color: result.color || "#ffffff",
      note: result.note || "Steady growth",
      description: result.description || "The plant absorbed the day's energy.",
    };
  } catch (error) {
    console.error("Error generating daily growth frame:", error);
    return {
      color: "#888888",
      note: "Data missing",
      description: "Growth continued unobserved.",
    };
  }
};
