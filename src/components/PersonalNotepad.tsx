import React from 'react';
import { FileText, Save, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface PersonalNotepadProps {
  content: string;
  onChangeContent: (text: string) => void;
  lastUpdated?: string;
  onBrainDumpToTask?: () => void;
}

export const PersonalNotepad: React.FC<PersonalNotepadProps> = ({
  content,
  onChangeContent,
  lastUpdated,
  onBrainDumpToTask
}) => {
  const charCount = content.length;
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  const formatDate = (isoStr?: string) => {
    if (!isoStr) return 'Not saved yet';
    try {
      const date = new Date(isoStr);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return 'Recently';
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl flex flex-col h-full" id="personal-notepad">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-amber-500" />
          <h3 className="text-sm font-display font-bold text-white tracking-wide">
            Personal Notepad & Scratchpad
          </h3>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1 animate-pulse">
            <Save className="w-3 h-3" />
            Auto-saved {lastUpdated ? formatDate(lastUpdated) : ''}
          </span>
        </div>
      </div>

      {/* Editor Body */}
      <div className="p-5 flex-grow flex flex-col gap-3 min-h-[220px]">
        <textarea
          value={content}
          onChange={(e) => onChangeContent(e.target.value)}
          placeholder="Unstructured thoughts, reminders, copy-pasted info, or scratchpad drafts go here... Click 'Brain Dump Parse' above to easily structure these notes into AI-timed tasks later!"
          className="w-full flex-grow bg-slate-950 border border-slate-800/80 rounded-lg p-4 text-xs font-sans text-slate-300 placeholder-slate-600 focus:outline-none focus:border-amber-500/40 focus:ring-1 focus:ring-amber-500/10 leading-relaxed resize-none h-full"
          id="notepad-textarea"
        />

        <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
          <div>
            <span>{charCount} chars</span>
            <span className="mx-2">•</span>
            <span>{wordCount} words</span>
          </div>

          {onBrainDumpToTask && content.trim().length > 10 && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              onClick={onBrainDumpToTask}
              className="flex items-center gap-1 text-xs px-2.5 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-semibold"
              title="Convert this notepad text into an AI task"
              id="notepad-convert-btn"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Convert to Task
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
};
