import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of Gemini API client
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY is not configured. Please add your API key in the Secrets panel (Settings > Secrets) to enable AI scheduling and analysis.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Model fallback generator to handle 503 high demand or capacity limits gracefully
async function generateContentWithFallback(params: {
  contents: any;
  config?: any;
}) {
  const ai = getAIClient();
  const models = ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"];
  let lastError: any = null;

  for (const model of models) {
    try {
      console.log(`[Gemini Engine] Querying model: ${model}`);
      const response = await ai.models.generateContent({
        ...params,
        model: model
      });
      return response;
    } catch (err: any) {
      console.error(`[Gemini Engine] Model ${model} failed:`, err);
      lastError = err;
      const errMsg = String(err?.message || err || "");
      const isTransient = errMsg.includes("503") || 
                          errMsg.includes("demand") || 
                          errMsg.includes("UNAVAILABLE") || 
                          errMsg.includes("ResourceExhausted") || 
                          errMsg.includes("limit") || 
                          errMsg.includes("overloaded") ||
                          errMsg.includes("busy");
      if (!isTransient) {
        throw err;
      }
    }
  }
  throw lastError;
}

// Ensure error handler works nicely
const handleApiError = (res: express.Response, error: any) => {
  console.error("API Error:", error);
  res.status(500).json({
    error: error instanceof Error ? error.message : "An unexpected error occurred",
    details: error
  });
};

// 1. Prioritization Endpoint
app.post("/api/ai/prioritize", async (req, res) => {
  try {
    const { tasks, userMode, categoryBiases = {} } = req.body;
    
    if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
      return res.json({ prioritizedTasks: [] });
    }

    const formattedTasks = tasks.map(t => ({
      id: t.id,
      title: t.title,
      description: t.description || "",
      deadline: t.deadline,
      estimatedMinutes: t.estimatedMinutes,
      completed: t.completed,
      category: t.category,
      createdAt: t.createdAt,
      subTasksCount: t.subTasks?.length || 0,
      completedSubTasksCount: t.subTasks?.filter((st: any) => st.completed).length || 0,
      daysUnchanged: t.lastStatusChange ? Math.floor((Date.now() - new Date(t.lastStatusChange).getTime()) / (1000 * 60 * 60 * 24)) : 0
    }));

    const response = await generateContentWithFallback({
      contents: `You are the core agentic intelligence for "Focus Activated", an app designed to help users beat procrastination and manage time.
      
      Review the user's tasks and prioritize them. The user's profile mode is: ${userMode}.
      Here are the current category speed biases for the user (multiplier where >1.0 means they consistently underestimate duration): ${JSON.stringify(categoryBiases)}.
      Current local time is: ${new Date().toISOString()}.
      
      Tasks to prioritize:
      ${JSON.stringify(formattedTasks, null, 2)}
      
      For each task, return:
      1. 'id' matching the input task.
      2. 'priorityOrder': Unique rank (1 = highest priority).
      3. 'aiExplanation': Live, non-templated one-line explanation of why this task is placed here, mentioning specific details (e.g. "Urgent: Deadline is in 12 hours, and we noticed Assignments take you 30% longer").
      4. 'procrastinationRisk': Assess if the task triggers any of the following 4 procrastination styles, or return null if none apply:
         - 'last_minute_rush': Created far in advance but untouched.
         - 'shiny_object': A tiny/fun task that shouldn't bury critical tasks, or a small task getting neglected due to big scary projects.
         - 'stagnation_trap': High daysUnchanged value (>2 days) with no progress.
         - 'optimism_bias': Estimated duration is highly unrealistic compared to time remaining before deadline, or has a high category bias multiplier.
      5. 'warningMessage': Friendly warning explaining the pattern.
      6. 'nextAction': A ultra-specific, non-scary, low-friction micro-action the user can take in under 5 minutes to break the ice (e.g. "Just open the document and write 1 sentence", "Open slide deck and pick a template").
      
      Maintain a tone that matches the mode:
      - 'student': Encouraging, academic-focused, structured.
      - 'professional': Crisp, corporate, efficiency-driven, direct.
      - 'entrepreneur': High-agency, risk-aware, strategic, fast-paced.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["prioritizedTasks"],
          properties: {
            prioritizedTasks: {
              type: Type.ARRAY,
              description: "List of task prioritization details",
              items: {
                type: Type.OBJECT,
                required: ["id", "priorityOrder", "aiExplanation"],
                properties: {
                  id: { type: Type.STRING },
                  priorityOrder: { type: Type.INTEGER },
                  aiExplanation: { type: Type.STRING },
                  procrastinationRisk: {
                    type: Type.OBJECT,
                    required: ["type", "warningMessage", "nextAction"],
                    properties: {
                      type: { 
                        type: Type.STRING, 
                        enum: ["last_minute_rush", "shiny_object", "stagnation_trap", "optimism_bias"] 
                      },
                      warningMessage: { type: Type.STRING },
                      nextAction: { type: Type.STRING }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error) {
    handleApiError(res, error);
  }
});

// 2. Automatic Sub-Task Breakdown Endpoint
app.post("/api/ai/breakdown", async (req, res) => {
  try {
    const { title, description, deadline, userMode, category, biasMultiplier = 1.0 } = req.body;
    
    if (!title) {
      return res.status(400).json({ error: "Task title is required" });
    }

    const response = await generateContentWithFallback({
      contents: `You are the "Focus Activated" sub-task planner. 
      Break down the following task into 3 to 5 logical, bite-sized, actionable sub-tasks.
      
      Task Title: "${title}"
      Description: "${description || "None provided"}"
      Deadline: ${deadline || "None specified"}
      User Mode: ${userMode}
      Category: ${category}
      User Category Bias Multiplier: ${biasMultiplier} (e.g. 1.2 means they take 20% longer on this type of work).
      
      Each sub-task must have:
      1. 'title': Short, concrete task description.
      2. 'estimatedMinutes': Time in minutes it should take. Ensure you scale this based on the User Category Bias Multiplier. If the default estimate was 30 minutes, and the bias is 1.3, make the estimate ~40 minutes and keep it realistic.

      Ensure the sub-tasks represent a logical chronological progression. Make them highly motivating and bite-sized to prevent overwhelm.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["subTasks"],
          properties: {
            subTasks: {
              type: Type.ARRAY,
              description: "Chronological breakdown of sub-tasks",
              items: {
                type: Type.OBJECT,
                required: ["title", "estimatedMinutes"],
                properties: {
                  title: { type: Type.STRING },
                  estimatedMinutes: { type: Type.INTEGER }
                }
              }
            }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error) {
    handleApiError(res, error);
  }
});

// 3. Daily Plan/Schedule Generation Endpoint
app.post("/api/ai/generate-schedule", async (req, res) => {
  try {
    const { tasks, userMode, workingHoursStart = "09:00", workingHoursEnd = "17:00" } = req.body;
    
    const ai = getAIClient();
    
    const activeTasks = (tasks || [])
      .filter((t: any) => !t.completed)
      .map((t: any) => ({
        id: t.id,
        title: t.title,
        estimatedMinutes: t.estimatedMinutes,
        category: t.category,
        aiPriorityOrder: t.aiPriorityOrder || 99
      }));

    const response = await generateContentWithFallback({
      contents: `You are the Daily Planner Agent for "Focus Activated". 
      Create an optimal daily chronological timeline starting from ${workingHoursStart} to ${workingHoursEnd}.
      
      Here are the user's active tasks, already sorted by AI priority:
      ${JSON.stringify(activeTasks, null, 2)}
      
      User Mode: ${userMode}
      
      Guidelines:
      1. Generate concrete 'blocks' of time covering the day.
      2. Distribute the highest priority tasks first.
      3. Do NOT exceed the working hours.
      4. Include short 'break' blocks (5-15 mins) and 'buffer' blocks (10-20 mins) between intense tasks to avoid burnout.
      5. Include a short 'routine' block (e.g., Morning planning, Review) if helpful.
      6. For each block, provide:
         - 'title': Block activity description (e.g., "Deep Work: [Task Title]", "Short break")
         - 'taskId': If this block is directly working on a task, provide the task's id, otherwise leave it empty/null.
         - 'startTime': format "HH:MM" (e.g. "09:30")
         - 'endTime': format "HH:MM" (e.g. "10:15")
         - 'durationMinutes': total duration of block
         - 'type': one of "task", "break", "buffer", "routine"
         - 'reasoning': briefly describe why this block is scheduled at this time.
      7. Provide a global 'aiReasoning' text summarizing the structure of the day in an encouraging style suited for the user's mode: ${userMode}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["blocks", "aiReasoning"],
          properties: {
            blocks: {
              type: Type.ARRAY,
              description: "Chronological daily schedule blocks",
              items: {
                type: Type.OBJECT,
                required: ["title", "startTime", "endTime", "durationMinutes", "type", "reasoning"],
                properties: {
                  title: { type: Type.STRING },
                  taskId: { type: Type.STRING },
                  startTime: { type: Type.STRING },
                  endTime: { type: Type.STRING },
                  durationMinutes: { type: Type.INTEGER },
                  type: { type: Type.STRING, enum: ["task", "break", "buffer", "routine"] },
                  reasoning: { type: Type.STRING }
                }
              }
            },
            aiReasoning: { type: Type.STRING }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error) {
    handleApiError(res, error);
  }
});

// 4. Real-Time Autonomous Rescheduling Endpoint
app.post("/api/ai/reschedule", async (req, res) => {
  try {
    const { currentBlocks, tasks, disruptedTaskId, actualMinutes, estimatedMinutes, userMode } = req.body;
    
    if (!currentBlocks || !Array.isArray(currentBlocks)) {
      return res.status(400).json({ error: "currentBlocks list is required" });
    }

    const ai = getAIClient();
    
    // Find the disrupted task details if possible
    const disruptedTask = tasks?.find((t: any) => t.id === disruptedTaskId);
    const disruptedTitle = disruptedTask?.title || "Current Task";

    const response = await generateContentWithFallback({
      contents: `You are the Real-time Rescheduling Engine for "Focus Activated".
      The user had a scheduling disruption:
      The task "${disruptedTitle}" took ${actualMinutes} minutes to complete or run-over, when it was only estimated to take ${estimatedMinutes} minutes (a difference of +${actualMinutes - estimatedMinutes} minutes).
      
      We must automatically shift, reschedule, and adapt the remaining day's schedule blocks starting from the completion point of this task.
      
      Here is the current daily schedule:
      ${JSON.stringify(currentBlocks, null, 2)}
      
      Here are the current pending tasks:
      ${JSON.stringify(tasks?.filter((t: any) => !t.completed).map((t: any) => ({ id: t.id, title: t.title, estimatedMinutes: t.estimatedMinutes })), null, 2)}
      
      Instructions:
      1. Adapt and shift the start and end times of the remaining schedule blocks.
      2. If necessary, you may slightly shorten buffer/break blocks or split tasks to ensure everything fits, or extend the day's end if they cannot be compacted.
      3. Produce a new chronological set of blocks.
      4. Provide a 'liveReasoning' explanation summarizing the disruption and details of how the schedule was salvaged (e.g. "We extended your afternoon buffer slightly and shortened your break by 5 minutes to accommodate the coding overrun so you still finish on time!"). Keep the tone matching: ${userMode}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["blocks", "liveReasoning"],
          properties: {
            blocks: {
              type: Type.ARRAY,
              description: "Adjusted chronological schedule blocks",
              items: {
                type: Type.OBJECT,
                required: ["title", "startTime", "endTime", "durationMinutes", "type", "reasoning"],
                properties: {
                  title: { type: Type.STRING },
                  taskId: { type: Type.STRING },
                  startTime: { type: Type.STRING },
                  endTime: { type: Type.STRING },
                  durationMinutes: { type: Type.INTEGER },
                  type: { type: Type.STRING, enum: ["task", "break", "buffer", "routine"] },
                  reasoning: { type: Type.STRING }
                }
              }
            },
            liveReasoning: { type: Type.STRING }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error) {
    handleApiError(res, error);
  }
});

// 5. Voice/Audio Transcription Fallback Helper
app.post("/api/ai/transcribe-voice", async (req, res) => {
  try {
    const { transcriptSuggestion, userMode } = req.body;
    
    // In many browser/iframe contexts, mic input is restricted or Web Speech API isn't available.
    // This helper endpoint allows "Focus Activated" to leverage Gemini to convert a quick brain-dump / chaotic sentence 
    // into a fully formed task draft with: { title, description, category, estimatedMinutes }.
    const response = await generateContentWithFallback({
      contents: `You are the "Focus Activated" intelligent task parser.
      A user said something chaotic or dictated a quick voice memo.
      Voice input: "${transcriptSuggestion}"
      
      Based on this voice memo, extract and formulate a beautiful structured task:
      1. 'title': Clear, actionable task title.
      2. 'description': Brief summary of what is requested.
      3. 'category': Choose the best suited category for the user mode: ${userMode}.
         Categories available:
         - Student: "Assignments", "Exams", "Projects", "Applications", "Personal"
         - Professional: "Meetings", "Deliverables", "Client Work", "Bill Payments", "Interviews", "Personal"
         - Entrepreneur: "Fundraising", "Product Launches", "Investor Meetings", "Vendor Deadlines", "Client Deliverables", "Personal"
      4. 'estimatedMinutes': Guess a realistic duration in minutes (integer) based on the task complexity. Default to 30 if uncertain.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["title", "description", "category", "estimatedMinutes"],
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            category: { type: Type.STRING },
            estimatedMinutes: { type: Type.INTEGER }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error) {
    handleApiError(res, error);
  }
});


// Handle Vite or static resources
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer().catch(err => {
  console.error("Failed to start server", err);
});
