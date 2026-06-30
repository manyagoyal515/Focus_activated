import React from 'react';
import { UserMode } from '../types';
import { GraduationCap, Briefcase, Rocket, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface UserModeModalProps {
  currentMode: UserMode | null;
  onSelectMode: (mode: UserMode) => void;
  isOpen: boolean;
  onClose?: () => void;
}

export const UserModeModal: React.FC<UserModeModalProps> = ({
  currentMode,
  onSelectMode,
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  const modesInfo = [
    {
      id: 'student' as UserMode,
      title: 'Student',
      description: 'Optimize assignments, test prep, and research with structured deadlines.',
      categories: ['Assignments', 'Exams', 'Projects', 'Applications', 'Personal'],
      tone: 'Encouraging, academic, supportive',
      icon: GraduationCap,
      color: 'from-blue-500/20 to-blue-600/10 border-blue-500/30 text-blue-400'
    },
    {
      id: 'professional' as UserMode,
      title: 'Professional',
      description: 'Manage clients, meetings, and deliverable workflows with high efficiency.',
      categories: ['Meetings', 'Deliverables', 'Client Work', 'Bill Payments', 'Interviews', 'Personal'],
      tone: 'Crisp, corporate, efficiency-driven, direct',
      icon: Briefcase,
      color: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30 text-emerald-400'
    },
    {
      id: 'entrepreneur' as UserMode,
      title: 'Entrepreneur',
      description: 'Conquer pitch decks, fundraising, launches, and fast-changing strategic goals.',
      categories: ['Fundraising', 'Product Launches', 'Investor Meetings', 'Vendor Deadlines', 'Client Deliverables', 'Personal'],
      tone: 'High-agency, risk-aware, strategic, fast-paced',
      icon: Rocket,
      color: 'from-purple-500/20 to-purple-600/10 border-purple-500/30 text-purple-400'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-4xl overflow-hidden bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl"
        id="user-mode-modal"
      >
        <div className="p-8 md:p-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
              Activate Your Focus Engine
            </h2>
          </div>
          
          <p className="max-w-2xl text-slate-400 mb-8 font-sans text-sm md:text-base">
            "Focus Activated" is an agentic AI productivity companion. To align the AI's background reasoning, priority scoring, rescheduling alerts, and personality, please choose your current context:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {modesInfo.map((m) => {
              const Icon = m.icon;
              const isSelected = currentMode === m.id;
              
              return (
                <button
                  key={m.id}
                  onClick={() => onSelectMode(m.id)}
                  className={`group relative flex flex-col items-start p-6 text-left rounded-xl transition-all duration-300 border bg-gradient-to-br ${
                    isSelected 
                      ? 'border-amber-500 bg-slate-800/80 shadow-lg ring-1 ring-amber-500/30' 
                      : 'border-slate-800 bg-slate-950/40 hover:bg-slate-800/30 hover:border-slate-700'
                  }`}
                  id={`mode-btn-${m.id}`}
                >
                  <div className={`p-3 rounded-lg mb-4 bg-gradient-to-br ${m.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  
                  <h3 className="text-lg font-display font-bold text-white mb-2 flex items-center gap-2">
                    {m.title}
                    {isSelected && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 font-mono">
                        Active
                      </span>
                    )}
                  </h3>
                  
                  <p className="text-xs text-slate-400 mb-4 flex-grow font-sans leading-relaxed">
                    {m.description}
                  </p>
                  
                  <div className="w-full pt-4 border-t border-slate-800/60 mt-auto">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 block mb-1.5">
                      Tailored Categories:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {m.categories.slice(0, 3).map(cat => (
                        <span key={cat} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-sans">
                          {cat}
                        </span>
                      ))}
                      {m.categories.length > 3 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-sans font-mono">
                          +{m.categories.length - 3}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 text-[10px] font-mono text-slate-500">
                    <span className="text-amber-500/70">Tone: </span>{m.tone}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between border-t border-slate-800/80 pt-6">
            <span className="text-xs text-slate-500 font-mono">
              * Change your mode anytime in the header settings
            </span>
            {onClose && currentMode && (
              <button
                onClick={onClose}
                className="px-5 py-2 text-sm font-semibold rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 transition"
                id="close-mode-modal"
              >
                Continue to Dashboard
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
