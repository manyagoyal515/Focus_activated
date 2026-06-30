import { useState, useEffect, useRef } from 'react';
import { Task, SubTask, UserMode, DailySchedule, CompletionHistoryItem, HistoricalAccuracyStats, NotepadState, TimeBlock } from './types';
import { UserModeModal } from './components/UserModeModal';
import { TaskBoard } from './components/TaskBoard';
import { TodayTimeline } from './components/TodayTimeline';
import { PersonalNotepad } from './components/PersonalNotepad';
import { ProgressTracker } from './components/ProgressTracker';
import { AudioAlarmController } from './components/AudioAlarmController';
import { VoiceInputWidget } from './components/VoiceInputWidget';
import { 
  Sparkles, ToggleLeft, Activity, Info, AlertTriangle, 
  Settings, Clock, CheckCircle2, ChevronRight, X, Play, RefreshCw, Volume2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Seeding helper for first-time onboarding
const getSeedTasksForMode = (mode: UserMode): Task[] => {
  const now = new Date();
  const deadlineDate = (hoursAhead: number) => {
    const d = new Date(now.getTime() + hoursAhead * 60 * 60 * 1000);
    return d.toISOString().slice(0, 16);
  };

  const commonProps = {
    completed: false,
    aiPriorityOrder: 99,
    aiExplanation: "Generating agent assessment...",
    createdAt: now.toISOString(),
  };

  if (mode === 'student') {
    return [
      {
        id: 'seed-st-1',
        title: "Complete History term-paper thesis statement",
        description: "Need to select primary source citations and write down the core 3 paragraph claims. It's safe but stagnant.",
        deadline: deadlineDate(24),
        estimatedMinutes: 45,
        category: "Assignments",
        subTasks: [
          { id: 'st-1-1', title: "Review source notes from library list", estimatedMinutes: 15, completed: false },
          { id: 'st-1-2', title: "Draft thesis statement paragraph draft", estimatedMinutes: 15, completed: false },
          { id: 'st-1-3', title: "Verify MLA bibliography formatting rules", estimatedMinutes: 15, completed: false }
        ],
        lastStatusChange: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 days ago
        ...commonProps
      },
      {
        id: 'seed-st-2',
        title: "Calculus Limits practice sheet (Section 4.3)",
        description: "20 high-friction calculus limits questions. Left untouched, risks last-minute stress.",
        deadline: deadlineDate(12),
        estimatedMinutes: 60,
        category: "Exams",
        subTasks: [
          { id: 'st-2-1', title: "Read Chapter 4 overview and theorems", estimatedMinutes: 20, completed: false },
          { id: 'st-2-2', title: "Solve odd problems (1-15)", estimatedMinutes: 30, completed: false },
          { id: 'st-2-3', title: "Check answers and note down formulas", estimatedMinutes: 10, completed: false }
        ],
        lastStatusChange: now.toISOString(),
        ...commonProps
      },
      {
        id: 'seed-st-3',
        title: "Refine College Scholarship application form",
        description: "Short response essays need editing. Highly vulnerable to optimism bias.",
        deadline: deadlineDate(48),
        estimatedMinutes: 90,
        category: "Applications",
        subTasks: [
          { id: 'st-3-1', title: "Write initial draft of prompt 2", estimatedMinutes: 40, completed: false },
          { id: 'st-3-2', title: "Revise prompt 1 against word limits", estimatedMinutes: 30, completed: false },
          { id: 'st-3-3', title: "Submit and capture PDF receipt", estimatedMinutes: 20, completed: false }
        ],
        lastStatusChange: now.toISOString(),
        ...commonProps
      }
    ];
  } else if (mode === 'professional') {
    return [
      {
        id: 'seed-pr-1',
        title: "Structure quarterly marketing review deck",
        description: "Needs clean diagrams, revenue tables, and stakeholder callout summaries.",
        deadline: deadlineDate(18),
        estimatedMinutes: 90,
        category: "Deliverables",
        subTasks: [
          { id: 'pr-1-1', title: "Pull Q2 advertising ROI stats spreadsheet", estimatedMinutes: 30, completed: false },
          { id: 'pr-1-2', title: "Organize main deck slides (1-8)", estimatedMinutes: 40, completed: false },
          { id: 'pr-1-3', title: "Format corporate theme aesthetics", estimatedMinutes: 20, completed: false }
        ],
        lastStatusChange: now.toISOString(),
        ...commonProps
      },
      {
        id: 'seed-pr-2',
        title: "Finalize contractor deliverable specifications",
        description: "Sitting untouched on task board for 3 days. High danger of project slippage.",
        deadline: deadlineDate(36),
        estimatedMinutes: 60,
        category: "Client Work",
        subTasks: [
          { id: 'pr-2-1', title: "Review client original request outline", estimatedMinutes: 20, completed: false },
          { id: 'pr-2-2', title: "Draft milestones scope checklist doc", estimatedMinutes: 30, completed: false },
          { id: 'pr-2-3', title: "Email draft doc for internal alignment", estimatedMinutes: 10, completed: false }
        ],
        lastStatusChange: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        ...commonProps
      }
    ];
  } else {
    // Entrepreneur
    return [
      {
        id: 'seed-en-1',
        title: "Incorporate Series-A slide deck feedback",
        description: "Investor comments on market sizing, LTV, and CAC formulas are complicated.",
        deadline: deadlineDate(14),
        estimatedMinutes: 120,
        category: "Fundraising",
        subTasks: [
          { id: 'en-1-1', title: "Revise TAM slide diagram with real citations", estimatedMinutes: 45, completed: false },
          { id: 'en-1-2', title: "Fix financial projections cohort margins", estimatedMinutes: 45, completed: false },
          { id: 'en-1-3', title: "Sync deck export with shared Google Drive", estimatedMinutes: 30, completed: false }
        ],
        lastStatusChange: now.toISOString(),
        ...commonProps
      },
      {
        id: 'seed-en-2',
        title: "Draft Product-Hunt teaser text & launch assets",
        description: "Product launching next week. Shiny object task that risks pulling away focus.",
        deadline: deadlineDate(72),
        estimatedMinutes: 45,
        category: "Product Launches",
        subTasks: [
          { id: 'en-2-1', title: "Write PH promotional tagline options", estimatedMinutes: 15, completed: false },
          { id: 'en-2-2', title: "Prepare screenshots with mock outlines", estimatedMinutes: 20, completed: false },
          { id: 'en-2-3', title: "Draft team onboarding newsletter", estimatedMinutes: 10, completed: false }
        ],
        lastStatusChange: now.toISOString(),
        ...commonProps
      }
    ];
  }
};

const initialStats: HistoricalAccuracyStats = {
  totalCompleted: 0,
  averageEstimateMinutes: 0,
  averageActualMinutes: 0,
  globalBiasMultiplier: 1.0,
  categoryBiases: {}
};

export default function App() {
  // Core State
  const [userMode, setUserMode] = useState<UserMode | null>(null);
  const [showModeModal, setShowModeModal] = useState<boolean>(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [schedule, setSchedule] = useState<DailySchedule | null>(null);
  const [notepadContent, setNotepadContent] = useState<string>('');
  const [notepadLastUpdated, setNotepadLastUpdated] = useState<string>('');
  const [completions, setCompletions] = useState<CompletionHistoryItem[]>([]);
  const [stats, setStats] = useState<HistoricalAccuracyStats>(initialStats);

  // Focus/Alarm Countdown States
  const [activeMicroAction, setActiveMicroAction] = useState<{ taskId: string; actionText: string } | null>(null);
  const [microSecondsLeft, setMicroSecondsLeft] = useState<number>(0);
  const [isAlarmTriggered, setIsAlarmTriggered] = useState<boolean>(false);
  const [alarmReason, setAlarmReason] = useState<string>('');

  // Process overlays
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);
  const [isRescheduling, setIsRescheduling] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Complete Flow dialog target
  const [taskToComplete, setTaskToComplete] = useState<Task | null>(null);
  const [actualDurationLogged, setActualDurationLogged] = useState<number>(30);

  const microTimerRef = useRef<number | null>(null);

  // Onboarding & LocalStorage Loading
  useEffect(() => {
    try {
      const storedMode = localStorage.getItem('focus_activated_mode') as UserMode;
      const storedTasks = localStorage.getItem('focus_activated_tasks');
      const storedSchedule = localStorage.getItem('focus_activated_schedule');
      const storedNotepad = localStorage.getItem('focus_activated_notepad');
      const storedCompletions = localStorage.getItem('focus_activated_completions');
      const storedStats = localStorage.getItem('focus_activated_stats');

      if (storedMode) {
        setUserMode(storedMode);
      } else {
        setShowModeModal(true);
      }

      if (storedTasks) {
        setTasks(JSON.parse(storedTasks));
      }

      if (storedSchedule) {
        setSchedule(JSON.parse(storedSchedule));
      }

      if (storedNotepad) {
        const parsedNotepad = JSON.parse(storedNotepad) as NotepadState;
        setNotepadContent(parsedNotepad.content);
        setNotepadLastUpdated(parsedNotepad.lastUpdated);
      }

      if (storedCompletions) {
        setCompletions(JSON.parse(storedCompletions));
      }

      if (storedStats) {
        setStats(JSON.parse(storedStats));
      }
    } catch (err) {
      console.error("Failed to load state from localStorage:", err);
    }
  }, []);

  // Save changes to localStorage on updates
  const saveTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    localStorage.setItem('focus_activated_tasks', JSON.stringify(newTasks));
  };

  const saveSchedule = (newSchedule: DailySchedule | null) => {
    setSchedule(newSchedule);
    if (newSchedule) {
      localStorage.setItem('focus_activated_schedule', JSON.stringify(newSchedule));
    } else {
      localStorage.removeItem('focus_activated_schedule');
    }
  };

  const saveCompletionsAndStats = (newHistory: CompletionHistoryItem[], newStats: HistoricalAccuracyStats) => {
    setCompletions(newHistory);
    setStats(newStats);
    localStorage.setItem('focus_activated_completions', JSON.stringify(newHistory));
    localStorage.setItem('focus_activated_stats', JSON.stringify(newStats));
  };

  // Auto-Save Notepad content
  const handleNotepadChange = (newVal: string) => {
    setNotepadContent(newVal);
    const timeNow = new Date().toISOString();
    setNotepadLastUpdated(timeNow);
    localStorage.setItem('focus_activated_notepad', JSON.stringify({
      content: newVal,
      lastUpdated: timeNow
    }));
  };

  // Select User Mode handler (and seed tasks if empty)
  const handleSelectMode = (mode: UserMode) => {
    setUserMode(mode);
    localStorage.setItem('focus_activated_mode', mode);
    
    // If tasks list is empty, seed it to look spectacular instantly
    if (tasks.length === 0) {
      const seeds = getSeedTasksForMode(mode);
      saveTasks(seeds);
      
      // Auto trigger AI evaluation on seed tasks
      triggerAiPrioritization(seeds, mode, stats.categoryBiases);
    } else {
      // Reorder existing tasks in background
      triggerAiPrioritization(tasks, mode, stats.categoryBiases);
    }
    
    setShowModeModal(false);
  };

  // Trigger Gemini Prioritization API Route
  const triggerAiPrioritization = async (currentTasks: Task[], mode: UserMode, biases: Record<string, number> = {}) => {
    if (currentTasks.length === 0) return;
    setIsAiThinking(true);
    setErrorMsg(null);
    try {
      const response = await fetch("/api/ai/prioritize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: currentTasks,
          userMode: mode,
          categoryBiases: biases
        })
      });

      if (!response.ok) {
        throw new Error("Failed to consult Gemini agent for task scoring. Please ensure your Gemini key is configured.");
      }

      const result = await response.json();
      
      if (result.prioritizedTasks && Array.isArray(result.prioritizedTasks)) {
        // Map priority ratings, risk assessments, and justifications back to current tasks
        const updatedTasks = currentTasks.map(t => {
          const aiMatch = result.prioritizedTasks.find((item: any) => item.id === t.id);
          if (aiMatch) {
            return {
              ...t,
              aiPriorityOrder: aiMatch.priorityOrder,
              aiExplanation: aiMatch.aiExplanation,
              procrastinationRisk: aiMatch.procrastinationRisk || null
            };
          }
          return t;
        });

        saveTasks(updatedTasks);

        // Check if any task triggers URGENT alarms (high risk and optimism bias and near-term)
        const topUrgentTask = updatedTasks.find(t => 
          t.procrastinationRisk && 
          t.procrastinationRisk.type !== 'none' && 
          t.aiPriorityOrder === 1
        );
        if (topUrgentTask) {
          setAlarmReason(`CRITICAL RISK - "${topUrgentTask.title}": ${topUrgentTask.procrastinationRisk?.warningMessage}`);
          setIsAlarmTriggered(true);
        }
      }
    } catch (err: any) {
      console.warn(err);
      setErrorMsg(err.message || "Failed to prioritize tasks via AI. Standard list display active.");
    } finally {
      setIsAiThinking(false);
    }
  };

  // Trigger Gemini Sub-task Breakdown API
  const triggerSubTaskBreakdown = async (task: Task) => {
    setErrorMsg(null);
    try {
      const bias = stats.categoryBiases[task.category] || 1.0;
      const response = await fetch("/api/ai/breakdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          deadline: task.deadline,
          userMode: userMode,
          category: task.category,
          biasMultiplier: bias
        })
      });

      if (!response.ok) return;

      const data = await response.json();
      if (data.subTasks && Array.isArray(data.subTasks)) {
        const generatedSubs: SubTask[] = data.subTasks.map((st: any, idx: number) => ({
          id: `ai-sub-${task.id}-${idx}`,
          title: st.title,
          estimatedMinutes: st.estimatedMinutes,
          completed: false
        }));

        const updatedTasks = tasks.map(t => {
          if (t.id === task.id) {
            return { ...t, subTasks: generatedSubs };
          }
          return t;
        });
        saveTasks(updatedTasks);
      }
    } catch (err) {
      console.error("Failed to generate breakdown:", err);
    }
  };

  // Create Task Core
  const handleAddTask = async (taskData: {
    title: string;
    description: string;
    deadline: string;
    estimatedMinutes: number;
    category: string;
  }) => {
    const now = new Date();
    // Pre-calculate estimate based on user bias multiplier if exists
    const categoryBias = stats.categoryBiases[taskData.category] || 1.0;
    const adjustedMinutes = Math.round(taskData.estimatedMinutes * categoryBias);

    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: taskData.title,
      description: taskData.description,
      deadline: taskData.deadline,
      estimatedMinutes: adjustedMinutes,
      completed: false,
      category: taskData.category,
      createdAt: now.toISOString(),
      subTasks: [],
      aiPriorityOrder: tasks.length + 1,
      aiExplanation: "De-constructing task & queuing priority...",
      lastStatusChange: now.toISOString()
    };

    const updatedTasks = [...tasks, newTask];
    saveTasks(updatedTasks);

    // Call re-prioritization on the list
    if (userMode) {
      triggerAiPrioritization(updatedTasks, userMode, stats.categoryBiases);
      // Immediately request Gemini to generate subtasks
      triggerSubTaskBreakdown(newTask);
    }
  };

  // Delete Task
  const handleDeleteTask = (id: string) => {
    const updated = tasks.filter(t => t.id !== id);
    saveTasks(updated);
    if (userMode) {
      triggerAiPrioritization(updated, userMode, stats.categoryBiases);
    }
  };

  // Toggle Subtask
  const handleToggleSubTask = (taskId: string, subTaskId: string) => {
    const updated = tasks.map(t => {
      if (t.id === taskId) {
        const updatedSubs = t.subTasks.map(st => {
          if (st.id === subTaskId) {
            return { ...st, completed: !st.completed };
          }
          return st;
        });
        return { ...t, subTasks: updatedSubs, lastStatusChange: new Date().toISOString() };
      }
      return t;
    });
    saveTasks(updated);
  };

  // Custom sub task add
  const handleAddCustomSubTask = (taskId: string, title: string, estimatedMinutes: number) => {
    const updated = tasks.map(t => {
      if (t.id === taskId) {
        const newSub: SubTask = {
          id: `custom-sub-${Date.now()}`,
          title,
          estimatedMinutes,
          completed: false
        };
        return { ...t, subTasks: [...t.subTasks, newSub], lastStatusChange: new Date().toISOString() };
      }
      return t;
    });
    saveTasks(updated);
  };

  // Feedback Loop completion flow popup
  const handleTriggerCompleteFlow = (task: Task) => {
    setTaskToComplete(task);
    setActualDurationLogged(task.estimatedMinutes);
  };

  // Completing Task - updates metrics & learning multipliers!
  const handleFinishCompletionFlow = async () => {
    if (!taskToComplete) return;

    const now = new Date();
    const targetTask = taskToComplete;

    // Create the completion log
    const completedAt = now.toISOString();
    const newHistoryItem: CompletionHistoryItem = {
      taskId: targetTask.id,
      taskTitle: targetTask.title,
      category: targetTask.category,
      estimatedMinutes: targetTask.estimatedMinutes,
      actualMinutes: actualDurationLogged,
      completedAt
    };

    const newHistory = [newHistoryItem, ...completions];

    // Compute updated ML stats
    const totalCount = newHistory.length;
    const avgEst = newHistory.reduce((sum, h) => sum + h.estimatedMinutes, 0) / totalCount;
    const avgAct = newHistory.reduce((sum, h) => sum + h.actualMinutes, 0) / totalCount;
    const globalBias = avgAct / avgEst;

    // Compute category-specific bias multipliers
    const catGroups: Record<string, { est: number; act: number }> = {};
    newHistory.forEach(item => {
      if (!catGroups[item.category]) {
        catGroups[item.category] = { est: 0, act: 0 };
      }
      catGroups[item.category].est += item.estimatedMinutes;
      catGroups[item.category].act += item.actualMinutes;
    });

    const categoryBiases: Record<string, number> = {};
    Object.entries(catGroups).forEach(([cat, totals]) => {
      categoryBiases[cat] = totals.act / totals.est;
    });

    const newStats: HistoricalAccuracyStats = {
      totalCompleted: totalCount,
      averageEstimateMinutes: avgEst,
      averageActualMinutes: avgAct,
      globalBiasMultiplier: globalBias,
      categoryBiases
    };

    saveCompletionsAndStats(newHistory, newStats);

    // Set task as completed in state
    const updatedTasks = tasks.map(t => {
      if (t.id === targetTask.id) {
        return {
          ...t,
          completed: true,
          completedAt,
          actualMinutes: actualDurationLogged,
          lastStatusChange: completedAt
        };
      }
      return t;
    });
    saveTasks(updatedTasks);

    // Deactivate alarm if this was the culprit
    if (isAlarmTriggered && alarmReason.includes(targetTask.title)) {
      setIsAlarmTriggered(false);
    }

    setTaskToComplete(null);

    // 2. Real-Time Autonomous Rescheduling Block
    // Check if the actual duration differed from estimated duration and disrupted the timeline
    if (schedule && schedule.blocks && schedule.blocks.length > 0) {
      const taskInSchedule = schedule.blocks.find(b => b.taskId === targetTask.id);
      if (taskInSchedule && actualDurationLogged !== targetTask.estimatedMinutes) {
        // Disruption occurred! Reschedule the day autonomously
        setIsRescheduling(true);
        try {
          const response = await fetch("/api/ai/reschedule", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              currentBlocks: schedule.blocks,
              tasks: updatedTasks,
              disruptedTaskId: targetTask.id,
              actualMinutes: actualDurationLogged,
              estimatedMinutes: targetTask.estimatedMinutes,
              userMode: userMode
            })
          });

          if (response.ok) {
            const data = await response.json();
            if (data.blocks && Array.isArray(data.blocks)) {
              saveSchedule({
                date: schedule.date,
                blocks: data.blocks,
                aiReasoning: data.liveReasoning || schedule.aiReasoning
              });

              // Pop up a dynamic alert of the autonomous timeline adjustment
              setErrorMsg(`Timeline Repositioned: "${targetTask.title}" took longer than planned. Your remaining schedule has been automatically salvaged with AI reasoning!`);
            }
          }
        } catch (rescheduleErr) {
          console.error("Reschedule failed:", rescheduleErr);
        } finally {
          setIsRescheduling(false);
        }
      }
    }

    // Trigger normal priority recalculations
    if (userMode) {
      triggerAiPrioritization(updatedTasks, userMode, categoryBiases);
    }
  };

  // Generate Daily Schedule On-Demand
  const handleGenerateSchedule = async (start: string, end: string) => {
    if (tasks.filter(t => !t.completed).length === 0) {
      setErrorMsg("Please add some active tasks first before generating a daily timeline.");
      return;
    }

    setIsRescheduling(true);
    setErrorMsg(null);
    try {
      const response = await fetch("/api/ai/generate-schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks,
          userMode,
          workingHoursStart: start,
          workingHoursEnd: end
        })
      });

      if (!response.ok) {
        throw new Error("Unable to build timeline block schedules. Check Gemini configuration.");
      }

      const data = await response.json();
      if (data.blocks && Array.isArray(data.blocks)) {
        saveSchedule({
          date: new Date().toISOString().split('T')[0],
          blocks: data.blocks,
          aiReasoning: data.aiReasoning
        });
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to generate schedule.");
    } finally {
      setIsRescheduling(false);
    }
  };

  // Timeline operations
  const handleUpdateBlock = (blockId: string, updatedBlock: Partial<TimeBlock>) => {
    if (!schedule) return;
    const updatedBlocks = schedule.blocks.map(b => {
      if (b.id === blockId) {
        return { ...b, ...updatedBlock };
      }
      return b;
    });
    saveSchedule({ ...schedule, blocks: updatedBlocks });
  };

  const handleDeleteBlock = (blockId: string) => {
    if (!schedule) return;
    const updatedBlocks = schedule.blocks.filter(b => b.id !== blockId);
    saveSchedule({ ...schedule, blocks: updatedBlocks });
  };

  const handleAddManualBlock = (newBlock: Omit<TimeBlock, 'id'>) => {
    if (!schedule) {
      setSchedule({
        date: new Date().toISOString().split('T')[0],
        blocks: [{ ...newBlock, id: `block-${Date.now()}` }],
        aiReasoning: "Manually initiated layout."
      });
      return;
    }

    const updatedBlocks = [...schedule.blocks, { ...newBlock, id: `block-${Date.now()}` }].sort((a, b) => {
      return a.startTime.localeCompare(b.startTime);
    });
    saveSchedule({ ...schedule, blocks: updatedBlocks });
  };

  // Reset accuracy statistics
  const handleResetStats = () => {
    saveCompletionsAndStats([], initialStats);
  };

  // Handle Voice Input draft creation callback
  const handleTaskDraftCreated = (draft: {
    title: string;
    description: string;
    category: string;
    estimatedMinutes: number;
  }) => {
    const defaultDeadline = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16);
    handleAddTask({
      ...draft,
      deadline: defaultDeadline
    });
    setErrorMsg(`Draft task extracted & auto-added successfully: "${draft.title}" with a ${draft.estimatedMinutes}-minute estimate.`);
  };

  // Convert Scratchpad / brain dump notes to a structured task
  const handleBrainDumpToTask = async () => {
    if (!notepadContent.trim()) return;

    setIsAiThinking(true);
    try {
      const response = await fetch("/api/ai/transcribe-voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcriptSuggestion: notepadContent,
          userMode: userMode || 'student'
        })
      });

      if (response.ok) {
        const draft = await response.json();
        if (draft.title) {
          handleTaskDraftCreated(draft);
          setNotepadContent('');
          localStorage.removeItem('focus_activated_notepad');
        }
      }
    } catch (err) {
      console.error("Convert notepad draft failed:", err);
    } finally {
      setIsAiThinking(false);
    }
  };

  // Ice-breaker Micro-action timer
  const handleStartMicroAction = (taskId: string, actionText: string) => {
    if (microTimerRef.current) {
      clearInterval(microTimerRef.current);
    }
    setActiveMicroAction({ taskId, actionText });
    setMicroSecondsLeft(5 * 60); // 5 minutes count down

    microTimerRef.current = window.setInterval(() => {
      setMicroSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(microTimerRef.current!);
          microTimerRef.current = null;
          setActiveMicroAction(null);
          setErrorMsg("Ice-Breaker completed! Fantastic work conquering the initial procrastination hurdle.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleCancelMicroAction = () => {
    if (microTimerRef.current) {
      clearInterval(microTimerRef.current);
      microTimerRef.current = null;
    }
    setActiveMicroAction(null);
  };

  const formatSeconds = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-slate-100 font-sans pb-12">
      {/* Header Bar */}
      <header className="border-b border-white/10 bg-[#0A0A0A]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          
          {/* Logo & Tagline */}
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#38BDF8] uppercase">
              FOCUS ACTIVATED
            </h1>
            <p className="text-[10px] text-white/40 uppercase tracking-widest font-mono mt-0.5">
              Your AI-powered productivity companion
            </p>
          </div>

          {/* Controls Right */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Status indicators */}
            <div className="flex items-center gap-2 bg-[#1A1A1A] px-3 py-1.5 rounded-full border border-white/5">
              <div className={`w-2 h-2 rounded-full ${isAiThinking ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400 animate-pulse'}`} />
              <span className="text-[10px] font-mono uppercase tracking-tight text-white/70">
                {isAiThinking ? 'AI Thinking: Optimizing Schedule...' : 'AI Engine Online'}
              </span>
            </div>

            {userMode && (
              <div className="flex items-center gap-2 bg-[#38BDF8]/10 text-[#38BDF8] px-3.5 py-1.5 rounded-full border border-[#38BDF8]/20">
                <span className="text-[10px] font-semibold uppercase tracking-wider">
                  {userMode} Mode
                </span>
                <button
                  onClick={() => setShowModeModal(true)}
                  className="p-0.5 text-[#38BDF8] hover:text-white transition"
                  title="Configure Mode settings"
                  id="header-settings-toggle"
                >
                  <Settings className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* Primary Dashboard Container Grid */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Alerts & Toasts Center */}
        {errorMsg && (
          <div className="col-span-12" id="global-alert-toast">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200 font-sans flex items-start gap-2.5 shadow-md relative"
            >
              <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="flex-grow">
                {errorMsg}
              </div>
              <button
                onClick={() => setErrorMsg(null)}
                className="text-slate-400 hover:text-white shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          </div>
        )}

        {/* Column Left (Width 7/12 on Desktop) */}
        <div className="col-span-12 lg:col-span-7 space-y-6">
          {/* Voice input container */}
          {userMode && (
            <VoiceInputWidget
              userMode={userMode}
              onTaskDraftCreated={handleTaskDraftCreated}
            />
          )}

          {/* Task board layout */}
          {userMode && (
            <TaskBoard
              tasks={tasks}
              userMode={userMode}
              isAiThinking={isAiThinking}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
              onToggleSubTask={handleToggleSubTask}
              onAddCustomSubTask={handleAddCustomSubTask}
              onTriggerCompleteFlow={handleTriggerCompleteFlow}
              activeMicroAction={activeMicroAction}
              onStartMicroAction={handleStartMicroAction}
              onCancelMicroAction={handleCancelMicroAction}
            />
          )}
        </div>

        {/* Column Right (Width 5/12 on Desktop) */}
        <div className="col-span-12 lg:col-span-5 space-y-6">
          {/* Today Timeline / Chronological Scheduler */}
          <TodayTimeline
            schedule={schedule}
            tasks={tasks}
            isRescheduling={isRescheduling}
            onGenerateSchedule={handleGenerateSchedule}
            onUpdateBlock={handleUpdateBlock}
            onDeleteBlock={handleDeleteBlock}
            onAddManualBlock={handleAddManualBlock}
          />

          {/* Progress learning tracker */}
          <ProgressTracker
            stats={stats}
            history={completions}
            completedCount={tasks.filter(t => t.completed).length}
            pendingCount={tasks.filter(t => !t.completed).length}
            onResetStats={handleResetStats}
          />

          {/* Notepad widget */}
          <PersonalNotepad
            content={notepadContent}
            onChangeContent={handleNotepadChange}
            lastUpdated={notepadLastUpdated}
            onBrainDumpToTask={handleBrainDumpToTask}
          />
        </div>

      </main>

      {/* High Density Theme Footer */}
      <footer className="max-w-7xl mx-auto px-4 md:px-6 mt-12 pt-6 pb-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => {
              const el = document.getElementById("voice-input-widget");
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="flex items-center gap-2 text-white/40 hover:text-[#38BDF8] transition-colors font-mono uppercase tracking-wider text-[11px]"
          >
            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
              <span className="text-[14px]">🎙️</span>
            </div>
            <span>Jump to Voice Input</span>
          </button>
        </div>
      </footer>

      {/* Modals & Backdrop Controllers */}

      {/* 1. First-Use / Settings User Mode Switcher */}
      <UserModeModal
        currentMode={userMode}
        onSelectMode={handleSelectMode}
        isOpen={showModeModal}
        onClose={userMode ? () => setShowModeModal(false) : undefined}
      />

      {/* 2. Micro-Action live Countdown timer panel popup */}
      <AnimatePresence>
        {activeMicroAction && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 50 }}
            className="fixed bottom-6 left-6 z-40 bg-slate-900 border-2 border-emerald-500 rounded-xl shadow-2xl p-4 w-full max-w-sm"
            id="micro-countdown-widget"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono font-bold text-emerald-400 flex items-center gap-1.5 uppercase">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                Ice-Breaker active (5m)
              </span>
              <button
                onClick={handleCancelMicroAction}
                className="text-slate-500 hover:text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <h4 className="text-xs font-semibold text-slate-200 mb-1 font-display">
              Task Focus: {activeMicroAction.actionText}
            </h4>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-display font-bold text-emerald-400 font-mono tracking-tighter">
                {formatSeconds(microSecondsLeft)}
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                remaining
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-sans mt-2">
              Stay on this screen. Focus only on this tiny micro-action. Conquering the first 5 minutes defeats procrastination!
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Audio Alarm persistence controller */}
      <AudioAlarmController
        isAlarmTriggered={isAlarmTriggered}
        onDismissAlarm={() => setIsAlarmTriggered(false)}
        alarmReason={alarmReason}
      />

      {/* 4. Complete Task calibration dialog */}
      <AnimatePresence>
        {taskToComplete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl space-y-5"
              id="complete-flow-dialog"
            >
              <div className="text-center space-y-2">
                <div className="p-3 bg-amber-500/10 text-amber-400 rounded-full w-fit mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-display font-bold text-white leading-tight">
                  Fantastic achievement completing this task!
                </h3>
                <p className="text-xs text-slate-400 font-sans px-4">
                  Let's calibrate future estimates. How long did <span className="text-slate-200 font-bold">"{taskToComplete.title}"</span> actually take you to complete?
                </p>
              </div>

              {/* Slider for calibration duration input */}
              <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800/80">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-slate-500">Suggested (Est): {taskToComplete.estimatedMinutes}m</span>
                  <span className="text-amber-400 font-bold">{actualDurationLogged} minutes</span>
                </div>
                
                <input
                  type="range"
                  min="5"
                  max="300"
                  step="5"
                  value={actualDurationLogged}
                  onChange={(e) => setActualDurationLogged(Number(e.target.value))}
                  className="w-full accent-amber-500 h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer"
                  id="actual-duration-slider"
                />

                <div className="flex justify-between text-[10px] font-mono text-slate-600">
                  <span>5 mins</span>
                  <span>1 hour</span>
                  <span>5 hours</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setTaskToComplete(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 font-semibold text-xs transition"
                  id="cancel-complete-flow"
                >
                  Cancel
                </button>
                <button
                  onClick={handleFinishCompletionFlow}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs tracking-wide uppercase shadow-lg transition"
                  id="submit-complete-flow"
                >
                  Calibrate & Complete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
