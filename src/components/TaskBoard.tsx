import React, { useState } from 'react';
import { Task, SubTask, UserMode } from '../types';
import { 
  Plus, Calendar, Clock, Sparkles, CheckSquare, Square, 
  ChevronDown, ChevronUp, Trash2, ShieldAlert, Zap, Play, 
  Hourglass, AlertCircle, Volume2, PlusCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TaskBoardProps {
  tasks: Task[];
  userMode: UserMode;
  isAiThinking: boolean;
  onAddTask: (taskData: {
    title: string;
    description: string;
    deadline: string;
    estimatedMinutes: number;
    category: string;
  }) => void;
  onDeleteTask: (id: string) => void;
  onToggleSubTask: (taskId: string, subTaskId: string) => void;
  onAddCustomSubTask: (taskId: string, title: string, estimatedMinutes: number) => void;
  onTriggerCompleteFlow: (task: Task) => void;
  activeMicroAction: { taskId: string; actionText: string } | null;
  onStartMicroAction: (taskId: string, actionText: string) => void;
  onCancelMicroAction: () => void;
}

export const TaskBoard: React.FC<TaskBoardProps> = ({
  tasks,
  userMode,
  isAiThinking,
  onAddTask,
  onDeleteTask,
  onToggleSubTask,
  onAddCustomSubTask,
  onTriggerCompleteFlow,
  activeMicroAction,
  onStartMicroAction,
  onCancelMicroAction
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);
  
  // Adaptive categories based on UserMode
  const categoriesByMode: Record<UserMode, string[]> = {
    student: ['Assignments', 'Exams', 'Projects', 'Applications', 'Personal'],
    professional: ['Meetings', 'Deliverables', 'Client Work', 'Bill Payments', 'Interviews', 'Personal'],
    entrepreneur: ['Fundraising', 'Product Launches', 'Investor Meetings', 'Vendor Deadlines', 'Client Deliverables', 'Personal']
  };

  const categories = categoriesByMode[userMode];
  const [category, setCategory] = useState(categories[0]);

  // Expanded sub-tasks toggle state
  const [expandedTasks, setExpandedTasks] = useState<Record<string, boolean>>({});
  const [customSubTaskTitle, setCustomSubTaskTitle] = useState<Record<string, string>>({});
  const [customSubTaskMinutes, setCustomSubTaskMinutes] = useState<Record<string, number>>({});

  const toggleExpand = (taskId: string) => {
    setExpandedTasks(prev => ({ ...prev, [taskId]: !prev[taskId] }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    // Default deadline to end of today if empty
    let finalDeadline = deadline;
    if (!finalDeadline) {
      const today = new Date();
      today.setHours(23, 59, 59, 999);
      finalDeadline = today.toISOString().slice(0, 16);
    }

    onAddTask({
      title: title.trim(),
      description: description.trim(),
      deadline: finalDeadline,
      estimatedMinutes,
      category
    });

    // Reset Form
    setTitle('');
    setDescription('');
    setDeadline('');
    setEstimatedMinutes(30);
    setCategory(categories[0]);
    setShowAddForm(false);
  };

  // Helper to format ISO strings cleanly
  const formatDeadline = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return isoString;
    }
  };

  // Filter tasks into Active vs Completed
  const activeTasks = tasks.filter(t => !t.completed).sort((a, b) => a.aiPriorityOrder - b.aiPriorityOrder);
  const completedTasks = tasks.filter(t => t.completed).sort((a, b) => {
    return new Date(b.completedAt || '').getTime() - new Date(a.completedAt || '').getTime();
  });

  return (
    <div className="space-y-6" id="task-board-container">
      {/* Title Header bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          <h2 className="text-lg font-display font-bold text-white tracking-wide">
            Your Task Board <span className="text-xs font-mono font-normal text-slate-500">({activeTasks.length} active)</span>
          </h2>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1 text-xs px-3.5 py-2 rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 font-bold tracking-wide transition duration-150 shadow-md"
          id="toggle-add-task-btn"
        >
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </div>

      {/* Task Creation Form Dropdown */}
      <AnimatePresence>
        {showAddForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleFormSubmit}
            className="overflow-hidden bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl"
            id="add-task-form"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">Task Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Draft chemistry research essay"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500/50 placeholder-slate-600 font-sans"
                  id="task-title-input"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">Task Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500/50 font-sans"
                  id="task-category-input"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">Description / Notes</label>
              <textarea
                placeholder="Details of what needs to be done. The AI parses this to formulate logical, timed sub-tasks..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500/50 h-16 resize-none placeholder-slate-600 font-sans"
                id="task-description-input"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  Deadline Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500/50 font-sans"
                  id="task-deadline-input"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  Your Estimated Effort (Minutes)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="5"
                    max="300"
                    step="5"
                    value={estimatedMinutes}
                    onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                    className="flex-grow accent-amber-500 h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer"
                    id="task-est-range"
                  />
                  <span className="text-xs font-mono bg-slate-950 px-2 py-1 rounded text-amber-400 shrink-0 border border-slate-800">
                    {estimatedMinutes} min
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 rounded-lg text-xs font-mono text-slate-400 hover:text-white"
                id="cancel-add-task-btn"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-slate-800 text-amber-300 border border-amber-500/30 hover:bg-amber-500 hover:text-slate-950 font-semibold text-xs tracking-wide transition"
                id="submit-task-btn"
              >
                Submit & Auto-Breakdown Task
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* AI is thinking/re-evaluating overlay indicator */}
      {isAiThinking && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-lg" id="ai-thinking-state">
          <div className="flex items-center gap-3">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
            </div>
            <div>
              <span className="text-xs font-mono text-amber-300 font-bold block uppercase tracking-wider">
                AI is thinking...
              </span>
              <span className="text-[10px] text-slate-400 font-sans leading-tight">
                Evaluating deadlines, analyzing procrastination profiles, and generating prioritization reasoning.
              </span>
            </div>
          </div>
          <span className="text-[10px] text-slate-500 font-mono animate-pulse shrink-0">
            Running model/gemini-3.5-flash
          </span>
        </div>
      )}

      {/* Task List Section */}
      <div className="space-y-4">
        {activeTasks.length === 0 ? (
          <div className="text-center py-10 bg-slate-900/30 border border-slate-800/60 rounded-xl" id="no-active-tasks-banner">
            <Calendar className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-400 mb-1">No active tasks right now</p>
            <p className="text-xs text-slate-500 font-sans max-w-sm mx-auto">
              Click "Add Task" or use the "Voice Brain Dump" widget to create your first task. Let the AI build a custom roadmap for you!
            </p>
          </div>
        ) : (
          <div className="space-y-4" id="active-tasks-list">
            {activeTasks.map((task) => {
              const isExpanded = !!expandedTasks[task.id];
              const totalSub = task.subTasks?.length || 0;
              const completedSub = task.subTasks?.filter(st => st.completed).length || 0;
              const progressPercentage = totalSub > 0 ? Math.round((completedSub / totalSub) * 100) : 0;
              
              const isUrgent = task.procrastinationRisk && task.procrastinationRisk.type !== 'none';
              const isCurrentMicro = activeMicroAction?.taskId === task.id;

              return (
                <div
                  key={task.id}
                  className={`relative overflow-hidden rounded-xl border transition-all duration-300 ${
                    isCurrentMicro 
                      ? 'border-emerald-500/50 bg-slate-900/90 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                      : isUrgent
                        ? 'border-rose-950/40 bg-slate-900/50 hover:bg-slate-900/70 border-l-4 border-l-rose-500'
                        : 'border-slate-800 bg-slate-900/30 hover:bg-slate-900/50 border-l-4 border-l-slate-700'
                  }`}
                  id={`task-item-${task.id}`}
                >
                  {/* Task Card Body */}
                  <div className="p-4 md:p-5 flex flex-col md:flex-row items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0 w-full md:w-auto flex-grow">
                      {/* Checkbox button triggers complete loop */}
                      <button
                        onClick={() => onTriggerCompleteFlow(task)}
                        className="text-slate-400 hover:text-amber-400 transition shrink-0 mt-0.5"
                        title="Mark Complete"
                        id={`complete-task-btn-${task.id}`}
                      >
                        <Square className="w-5 h-5" />
                      </button>

                      {/* Title & Info */}
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-white truncate max-w-md font-sans">
                            {task.title}
                          </h3>
                          <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                            {task.category}
                          </span>
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            Priority #{task.aiPriorityOrder}
                          </span>
                        </div>

                        {task.description && (
                          <p className="text-xs text-slate-400 font-sans line-clamp-2 leading-relaxed">
                            {task.description}
                          </p>
                        )}

                        {/* Live AI Explanation text */}
                        {task.aiExplanation && (
                          <div className="text-[11px] font-sans text-amber-300/80 leading-relaxed italic flex items-center gap-1.5 pt-0.5">
                            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span>{task.aiExplanation}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Metadata & Actions Right */}
                    <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-start gap-3 w-full md:w-auto shrink-0 border-t md:border-t-0 border-slate-800/60 pt-3 md:pt-0 mt-2 md:mt-0">
                      <div className="flex items-center gap-3 font-mono text-[10px] text-slate-500">
                        <div className="flex items-center gap-1" title="Deadline">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{formatDeadline(task.deadline)}</span>
                        </div>
                        <div className="flex items-center gap-1" title="Estimated Time">
                          <Clock className="w-3.5 h-3.5" />
                          <span className="text-slate-300">{task.estimatedMinutes}m</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Sub task accordion toggler */}
                        <button
                          onClick={() => toggleExpand(task.id)}
                          className="flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-white px-2.5 py-1 rounded bg-slate-950/40 border border-slate-800 transition"
                          id={`expand-subtasks-${task.id}`}
                        >
                          <span>Roadmap ({completedSub}/{totalSub})</span>
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>

                        {/* Delete button */}
                        <button
                          onClick={() => onDeleteTask(task.id)}
                          className="p-1.5 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition"
                          title="Delete Task"
                          id={`delete-task-btn-${task.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Procrastination Nudge alert panel */}
                  {task.procrastinationRisk && (
                    <div className="px-4 py-3 bg-rose-500/5 border-t border-slate-800/50 flex flex-col md:flex-row items-center justify-between gap-3 text-xs leading-relaxed">
                      <div className="flex items-start gap-2 min-w-0">
                        <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-mono font-bold text-rose-400 uppercase tracking-wide mr-1.5">
                            {task.procrastinationRisk.type.replace(/_/g, ' ')} DETECTED:
                          </span>
                          <span className="text-slate-300 font-sans">{task.procrastinationRisk.warningMessage}</span>
                        </div>
                      </div>

                      {/* Micro Action Button */}
                      {!isCurrentMicro ? (
                        <button
                          onClick={() => onStartMicroAction(task.id, task.procrastinationRisk!.nextAction)}
                          className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500 hover:text-slate-950 font-bold transition"
                          id={`micro-action-btn-${task.id}`}
                        >
                          <Play className="w-3.5 h-3.5" />
                          Do Micro-Action: 5m
                        </button>
                      ) : (
                        <button
                          onClick={onCancelMicroAction}
                          className="shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold transition animate-pulse"
                          id={`running-micro-btn-${task.id}`}
                        >
                          <Hourglass className="w-3.5 h-3.5 animate-spin" />
                          Timer Running...
                        </button>
                      )}
                    </div>
                  )}

                  {/* Sub-Task Accordion Expansion Panel */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden bg-slate-950/60 border-t border-slate-800/50"
                      >
                        <div className="p-5 space-y-4">
                          {/* Progress slider mini */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[11px] font-mono text-slate-500">
                              <span>Action Steps Completion Progress</span>
                              <span>{progressPercentage}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                              <div className="h-full bg-amber-500 rounded-full" style={{ width: `${progressPercentage}%` }} />
                            </div>
                          </div>

                          {/* Sub tasks check list */}
                          <div className="space-y-2">
                            {(!task.subTasks || task.subTasks.length === 0) ? (
                              <p className="text-xs text-slate-500 font-sans italic">
                                Creating sub-tasks...
                              </p>
                            ) : (
                              <div className="space-y-2">
                                {task.subTasks.map((sub) => (
                                  <div
                                    key={sub.id}
                                    className="flex items-center justify-between p-2.5 bg-slate-900/40 hover:bg-slate-900/80 border border-slate-800/40 rounded-lg text-xs"
                                  >
                                    <button
                                      onClick={() => onToggleSubTask(task.id, sub.id)}
                                      className="flex items-center gap-2.5 text-slate-300 font-sans font-medium text-left min-w-0"
                                      id={`toggle-subtask-${task.id}-${sub.id}`}
                                    >
                                      {sub.completed ? (
                                        <CheckSquare className="w-4 h-4 text-amber-400 shrink-0" />
                                      ) : (
                                        <Square className="w-4 h-4 text-slate-600 shrink-0" />
                                      )}
                                      <span className={sub.completed ? 'line-through text-slate-500' : ''}>
                                        {sub.title}
                                      </span>
                                    </button>
                                    <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 shrink-0">
                                      {sub.estimatedMinutes}m
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Form to add custom sub-task */}
                          <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-900">
                            <input
                              type="text"
                              placeholder="Add custom action step..."
                              value={customSubTaskTitle[task.id] || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setCustomSubTaskTitle(prev => ({ ...prev, [task.id]: val }));
                              }}
                              className="flex-grow bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200"
                              id={`custom-sub-title-${task.id}`}
                            />
                            <div className="flex gap-2">
                              <input
                                type="number"
                                placeholder="Est (m)"
                                value={customSubTaskMinutes[task.id] || ''}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setCustomSubTaskMinutes(prev => ({ ...prev, [task.id]: val }));
                                }}
                                className="w-16 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 font-mono text-center"
                                id={`custom-sub-min-${task.id}`}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const titleText = customSubTaskTitle[task.id];
                                  const duration = customSubTaskMinutes[task.id] || 15;
                                  if (!titleText || !titleText.trim()) return;
                                  onAddCustomSubTask(task.id, titleText.trim(), duration);
                                  // Clear
                                  setCustomSubTaskTitle(prev => ({ ...prev, [task.id]: '' }));
                                  setCustomSubTaskMinutes(prev => ({ ...prev, [task.id]: 15 }));
                                }}
                                className="px-3 py-1 rounded bg-slate-800 text-amber-400 hover:bg-amber-400 hover:text-slate-950 font-mono text-xs font-bold shrink-0 transition"
                                id={`submit-custom-sub-${task.id}`}
                              >
                                + Step
                              </button>
                            </div>
                          </div>

                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Completed Tasks section header */}
      {completedTasks.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-slate-800/60" id="completed-tasks-section">
          <h3 className="text-xs font-mono text-slate-500 uppercase tracking-widest">
            Recently Calibrated & Completed ({completedTasks.length})
          </h3>
          <div className="space-y-2 opacity-65 hover:opacity-90 transition duration-300">
            {completedTasks.slice(0, 4).map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between p-3.5 bg-slate-950/40 border border-slate-900 rounded-lg text-xs"
                id={`completed-item-${task.id}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckSquare className="w-4 h-4 text-slate-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-slate-400 line-through font-sans block truncate">
                      {task.title}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      Done {task.completedAt ? new Date(task.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0 font-mono text-[10px] text-slate-500 space-x-2">
                  <span>Est: {task.estimatedMinutes}m</span>
                  <span className="text-slate-400 font-bold">Actual: {task.actualMinutes}m</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
