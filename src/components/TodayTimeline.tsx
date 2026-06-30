import React, { useState } from 'react';
import { DailySchedule, TimeBlock, Task } from '../types';
import { 
  Clock, Coffee, ShieldAlert, Zap, Plus, Trash2, 
  RefreshCw, CheckCircle, Sparkles, AlertCircle, Edit2, Check 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TodayTimelineProps {
  schedule: DailySchedule | null;
  tasks: Task[];
  isRescheduling: boolean;
  onGenerateSchedule: (workingStart: string, workingEnd: string) => void;
  onUpdateBlock: (blockId: string, updatedBlock: Partial<TimeBlock>) => void;
  onDeleteBlock: (blockId: string) => void;
  onAddManualBlock: (block: Omit<TimeBlock, 'id'>) => void;
}

export const TodayTimeline: React.FC<TodayTimelineProps> = ({
  schedule,
  tasks,
  isRescheduling,
  onGenerateSchedule,
  onUpdateBlock,
  onDeleteBlock,
  onAddManualBlock
}) => {
  const [workingStart, setWorkingStart] = useState('09:00');
  const [workingEnd, setWorkingEnd] = useState('17:00');
  
  // States for adding a manual block
  const [showAddBlock, setShowAddBlock] = useState(false);
  const [blockTitle, setBlockTitle] = useState('');
  const [blockStart, setBlockStart] = useState('09:00');
  const [blockEnd, setBlockEnd] = useState('10:00');
  const [blockType, setBlockType] = useState<'task' | 'break' | 'buffer' | 'routine'>('task');

  // Editing blocks state
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');

  const handleAddBlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockTitle.trim()) return;

    // Calculate duration in minutes
    const [startH, startM] = blockStart.split(':').map(Number);
    const [endH, endM] = blockEnd.split(':').map(Number);
    let duration = (endH * 60 + endM) - (startH * 60 + startM);
    if (duration <= 0) duration = 60; // fallback

    onAddManualBlock({
      title: blockTitle.trim(),
      startTime: blockStart,
      endTime: blockEnd,
      durationMinutes: duration,
      type: blockType,
      reasoning: "Manually customized slot by user."
    });

    setBlockTitle('');
    setShowAddBlock(false);
  };

  const startEditingBlock = (block: TimeBlock) => {
    setEditingBlockId(block.id);
    setEditTitle(block.title);
    setEditStart(block.startTime);
    setEditEnd(block.endTime);
  };

  const saveEditedBlock = (id: string) => {
    const [startH, startM] = editStart.split(':').map(Number);
    const [endH, endM] = editEnd.split(':').map(Number);
    let duration = (endH * 60 + endM) - (startH * 60 + startM);
    if (duration <= 0) duration = 60;

    onUpdateBlock(id, {
      title: editTitle,
      startTime: editStart,
      endTime: editEnd,
      durationMinutes: duration
    });

    setEditingBlockId(null);
  };

  const getBlockTypeStyles = (type: string) => {
    switch (type) {
      case 'task':
        return 'border-l-4 border-l-amber-500 bg-amber-500/5 text-amber-300 border-slate-800';
      case 'break':
        return 'border-l-4 border-l-emerald-500 bg-emerald-500/5 text-emerald-300 border-slate-800';
      case 'buffer':
        return 'border-l-4 border-l-purple-500 bg-purple-500/5 text-purple-300 border-slate-800';
      case 'routine':
        return 'border-l-4 border-l-blue-500 bg-blue-500/5 text-blue-300 border-slate-800';
      default:
        return 'border-l-4 border-l-slate-500 bg-slate-900/40 text-slate-300 border-slate-800';
    }
  };

  const getBlockIcon = (type: string) => {
    switch (type) {
      case 'task':
        return <Zap className="w-4 h-4 text-amber-400" />;
      case 'break':
        return <Coffee className="w-4 h-4 text-emerald-400" />;
      case 'buffer':
        return <Clock className="w-4 h-4 text-purple-400" />;
      default:
        return <Clock className="w-4 h-4 text-blue-400" />;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-6" id="today-timeline">
      {/* Settings Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/60 pb-5">
        <div>
          <h2 className="text-sm font-display font-bold text-white tracking-wide flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-500" />
            Today's Chronological Schedule
          </h2>
          <p className="text-[11px] text-slate-500 font-sans mt-0.5">
            AI-generated blocks balanced for peak focus intervals. Fully editable.
          </p>
        </div>

        {/* Generate / Settings form */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 text-[11px] font-mono text-slate-400">
            <input
              type="text"
              value={workingStart}
              onChange={(e) => setWorkingStart(e.target.value)}
              className="w-12 bg-slate-950 border border-slate-800 rounded px-1 py-0.5 text-center text-amber-400"
              title="Work Start Time"
            />
            <span>to</span>
            <input
              type="text"
              value={workingEnd}
              onChange={(e) => setWorkingEnd(e.target.value)}
              className="w-12 bg-slate-950 border border-slate-800 rounded px-1 py-0.5 text-center text-amber-400"
              title="Work End Time"
            />
          </div>

          <button
            onClick={() => onGenerateSchedule(workingStart, workingEnd)}
            disabled={isRescheduling}
            className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider px-3 py-1.5 rounded bg-slate-950 border border-amber-500/30 text-amber-300 hover:bg-amber-500 hover:text-slate-950 transition shrink-0"
            id="regenerate-schedule-btn"
          >
            {isRescheduling ? (
              <RefreshCw className="w-3 h-3 animate-spin" />
            ) : (
              <RefreshCw className="w-3 h-3" />
            )}
            {schedule ? 'Re-Generate' : 'Generate Daily Plan'}
          </button>
        </div>
      </div>

      {/* Main timeline listing */}
      <div className="relative">
        {!schedule || !schedule.blocks || schedule.blocks.length === 0 ? (
          <div className="text-center py-12 bg-slate-950/30 border border-slate-800/40 rounded-xl" id="no-schedule-box">
            <Clock className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-400 mb-1">Schedule not generated yet</p>
            <p className="text-[11px] text-slate-500 font-sans max-w-xs mx-auto mb-4">
              Specify your preferred working hours above and let the AI generate a realistic timeline balancing effort.
            </p>
            <button
              onClick={() => onGenerateSchedule(workingStart, workingEnd)}
              className="px-4 py-1.5 rounded bg-amber-500 text-slate-950 font-bold text-xs"
              id="init-schedule-btn"
            >
              Build My Daily Schedule Now
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Global AI reasoning summary bubble */}
            {schedule.aiReasoning && (
              <div className="p-3 bg-slate-950 border border-slate-800/80 rounded-lg flex items-start gap-2.5 text-xs text-slate-400 leading-relaxed font-sans" id="schedule-reasoning">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-mono font-bold text-amber-300 text-[10px] uppercase block tracking-wider mb-0.5">
                    Coaching Insights
                  </span>
                  {schedule.aiReasoning}
                </div>
              </div>
            )}

            {/* Vertical timeline line with blocks */}
            <div className="relative border-l-2 border-slate-800/60 pl-5 space-y-4 ml-2.5" id="timeline-list">
              {schedule.blocks.map((block) => {
                const isEditing = editingBlockId === block.id;

                return (
                  <div
                    key={block.id}
                    className="relative"
                    id={`timeline-block-${block.id}`}
                  >
                    {/* Circle Dot Marker on Left Line */}
                    <span className="absolute -left-[27px] top-4 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-slate-950 border-2 border-slate-700 text-[8px]" />

                    {/* Timeline Block Card */}
                    <div className={`p-4 rounded-xl border transition duration-200 hover:bg-slate-950/40 group ${getBlockTypeStyles(block.type)}`}>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        {/* Title & Type */}
                        <div className="flex-grow min-w-0">
                          {isEditing ? (
                            <div className="space-y-2">
                              <input
                                type="text"
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-100 font-sans w-full"
                                id={`edit-block-title-${block.id}`}
                              />
                              <div className="flex items-center gap-2 text-[11px] font-mono">
                                <input
                                  type="text"
                                  value={editStart}
                                  onChange={(e) => setEditStart(e.target.value)}
                                  className="bg-slate-950 border border-slate-800 rounded w-14 text-center text-amber-400"
                                />
                                <span>to</span>
                                <input
                                  type="text"
                                  value={editEnd}
                                  onChange={(e) => setEditEnd(e.target.value)}
                                  className="bg-slate-950 border border-slate-800 rounded w-14 text-center text-amber-400"
                                />
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                {getBlockIcon(block.type)}
                                <span className="text-xs font-semibold text-white tracking-wide font-sans">
                                  {block.title}
                                </span>
                                <span className="text-[9px] font-mono px-1.5 py-0.25 rounded bg-slate-950 border border-slate-800 text-slate-500 capitalize">
                                  {block.type}
                                </span>
                              </div>
                              {block.reasoning && (
                                <p className="text-[11px] text-slate-400 font-sans italic pl-6">
                                  {block.reasoning}
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Durations & Controls */}
                        <div className="shrink-0 flex items-center gap-3 self-end sm:self-center">
                          <div className="text-right font-mono text-[10px] shrink-0">
                            {isEditing ? (
                              <span className="text-slate-500">Editing...</span>
                            ) : (
                              <>
                                <span className="text-slate-400 font-bold block">
                                  {block.startTime} - {block.endTime}
                                </span>
                                <span className="text-slate-500">
                                  ({block.durationMinutes} mins)
                                </span>
                              </>
                            )}
                          </div>

                          {/* Action controls */}
                          <div className="flex items-center gap-1.5 shrink-0">
                            {isEditing ? (
                              <button
                                onClick={() => saveEditedBlock(block.id)}
                                className="p-1 rounded bg-amber-500 text-slate-950 hover:bg-amber-400 transition"
                                title="Save changes"
                                id={`save-block-${block.id}`}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <button
                                onClick={() => startEditingBlock(block)}
                                className="p-1 rounded text-slate-500 hover:text-white transition opacity-0 group-hover:opacity-100"
                                title="Edit Slot"
                                id={`edit-block-btn-${block.id}`}
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                            )}

                            <button
                              onClick={() => onDeleteBlock(block.id)}
                              className="p-1 rounded text-slate-500 hover:text-rose-400 transition opacity-0 group-hover:opacity-100"
                              title="Delete Slot"
                              id={`delete-block-btn-${block.id}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Manual Insert Block Drawer */}
      <div className="border-t border-slate-800/50 pt-4" id="manual-insert-timeline-section">
        {!showAddBlock ? (
          <button
            onClick={() => setShowAddBlock(true)}
            className="flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-amber-400 transition"
            id="toggle-manual-block-btn"
          >
            <Plus className="w-3.5 h-3.5" />
            Insert Custom Timeline Block
          </button>
        ) : (
          <form onSubmit={handleAddBlockSubmit} className="p-4 bg-slate-950/40 border border-slate-800 rounded-lg space-y-3" id="manual-block-form">
            <h4 className="text-xs font-mono font-bold text-slate-300">New Custom Slot Details</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500">Activity Title</label>
                <input
                  type="text"
                  placeholder="e.g., Quick coffee recharge"
                  value={blockTitle}
                  onChange={(e) => setBlockTitle(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 font-sans w-full"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500">Start & End Times</label>
                <div className="flex items-center gap-2 text-xs">
                  <input
                    type="text"
                    value={blockStart}
                    onChange={(e) => setBlockStart(e.target.value)}
                    placeholder="09:00"
                    className="bg-slate-900 border border-slate-800 rounded px-2 py-1 w-full text-center text-amber-400 font-mono"
                    required
                  />
                  <span>to</span>
                  <input
                    type="text"
                    value={blockEnd}
                    onChange={(e) => setBlockEnd(e.target.value)}
                    placeholder="09:30"
                    className="bg-slate-900 border border-slate-800 rounded px-2 py-1 w-full text-center text-amber-400 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500">Block Type</label>
                <select
                  value={blockType}
                  onChange={(e: any) => setBlockType(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-200 font-sans w-full"
                >
                  <option value="task">Task Focus Slot</option>
                  <option value="break">Break Refresh</option>
                  <option value="buffer">Buffer Time</option>
                  <option value="routine">Routine / Admin</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowAddBlock(false)}
                className="px-3 py-1 rounded text-[10px] font-mono text-slate-500 hover:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1 rounded bg-slate-800 text-amber-300 hover:bg-amber-400 hover:text-slate-950 font-semibold text-[10px] font-mono border border-amber-500/30"
              >
                Insert Slot
              </button>
            </div>
          </form>
        )}
      </div>

    </div>
  );
};
