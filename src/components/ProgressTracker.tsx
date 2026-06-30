import React from 'react';
import { HistoricalAccuracyStats, CompletionHistoryItem } from '../types';
import { Target, TrendingUp, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface ProgressTrackerProps {
  stats: HistoricalAccuracyStats;
  history: CompletionHistoryItem[];
  completedCount: number;
  pendingCount: number;
  onResetStats?: () => void;
}

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({
  stats,
  history,
  completedCount,
  pendingCount,
  onResetStats
}) => {
  const totalTasks = completedCount + pendingCount;
  const completionRate = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  // Render bias description
  const getBiasDescription = (multiplier: number) => {
    if (multiplier === 1.0) return { label: 'Optimal Accuracy', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' };
    if (multiplier > 1.05 && multiplier <= 1.2) {
      return { 
        label: 'Mild Optimism Bias', 
        color: 'text-amber-400', 
        bg: 'bg-amber-500/10 border-amber-500/20',
        explain: 'You underestimate task durations slightly. AI is scaling future estimations by +' + Math.round((multiplier - 1) * 100) + '%.'
      };
    }
    if (multiplier > 1.2) {
      return { 
        label: 'High Optimism Bias (Last-Minute Risk)', 
        color: 'text-rose-400', 
        bg: 'bg-rose-500/10 border-rose-500/20',
        explain: 'You consistently take much longer than planned. AI is padding remaining blocks by +' + Math.round((multiplier - 1) * 100) + '% to safeguard deadlines.'
      };
    }
    return { 
      label: 'Hyper-conservative Planner', 
      color: 'text-blue-400', 
      bg: 'bg-blue-500/10 border-blue-500/20',
      explain: 'You finish tasks faster than planned. Enjoy your extra free time blocks!'
    };
  };

  const biasInfo = getBiasDescription(stats.globalBiasMultiplier);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-6" id="progress-view">
      {/* Title */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-display font-bold text-white tracking-wide flex items-center gap-2">
          <Target className="w-5 h-5 text-amber-500" />
          Analytics & Learning Feedback Loop
        </h3>
        {onResetStats && history.length > 0 && (
          <button
            onClick={onResetStats}
            className="text-[10px] font-mono text-slate-500 hover:text-slate-300 flex items-center gap-1 transition"
            id="reset-stats-btn"
          >
            <RefreshCw className="w-3 h-3" />
            Reset Data
          </button>
        )}
      </div>

      {/* Grid of basic counts */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-slate-950/50 border border-slate-800/80 rounded-lg text-center">
          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
            Completed
          </div>
          <div className="text-xl font-display font-bold text-white">
            {completedCount}
          </div>
        </div>
        <div className="p-3 bg-slate-950/50 border border-slate-800/80 rounded-lg text-center">
          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
            Pending
          </div>
          <div className="text-xl font-display font-bold text-slate-300">
            {pendingCount}
          </div>
        </div>
        <div className="p-3 bg-slate-950/50 border border-slate-800/80 rounded-lg text-center">
          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
            Success Rate
          </div>
          <div className="text-xl font-display font-bold text-amber-400">
            {completionRate}%
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-mono text-slate-400">
          <span>Task Completion Progress</span>
          <span>{completedCount}/{totalTasks} tasks</span>
        </div>
        <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${completionRate}%` }}
            className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full"
          />
        </div>
      </div>

      {/* ML Time Estimation learning loop */}
      <div className="space-y-4">
        <div className="p-4 rounded-xl border flex flex-col gap-2.5 bg-gradient-to-b from-slate-950 to-slate-900 border-slate-800">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-mono font-bold tracking-wide uppercase text-slate-300">
              ML Estimation Optimizer
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-display font-bold text-white tracking-tight">
              {stats.globalBiasMultiplier.toFixed(2)}x
            </span>
            <span className={`text-xs font-semibold ${biasInfo.color}`}>
              {biasInfo.label}
            </span>
          </div>

          {biasInfo.explain && (
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              {biasInfo.explain}
            </p>
          )}

          {/* Average Times comparison */}
          <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-800/60 text-xs font-mono text-slate-500">
            <div>
              <span className="block text-[10px] uppercase text-slate-600 mb-0.5">Average Estimate:</span>
              <span className="text-slate-300 font-bold">{Math.round(stats.averageEstimateMinutes)} mins</span>
            </div>
            <div>
              <span className="block text-[10px] uppercase text-slate-600 mb-0.5">Average Actual:</span>
              <span className={`font-bold ${stats.globalBiasMultiplier > 1.05 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {Math.round(stats.averageActualMinutes)} mins
              </span>
            </div>
          </div>
        </div>

        {/* Category Accuracy list */}
        {Object.keys(stats.categoryBiases).length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              Category Time Multipliers
            </h4>
            <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden text-xs font-sans">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-900 border-b border-slate-800/80 text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                    <th className="py-2 px-3">Category</th>
                    <th className="py-2 px-3 text-right">Adjustment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {Object.entries(stats.categoryBiases).map(([cat, val]) => {
                    const valNum = val as number;
                    return (
                      <tr key={cat} className="hover:bg-slate-900/30">
                        <td className="py-2 px-3 text-slate-300">{cat}</td>
                        <td className={`py-2 px-3 text-right font-bold ${
                          valNum > 1.1 ? 'text-red-400' : valNum < 0.95 ? 'text-blue-400' : 'text-emerald-400'
                        }`}>
                          {valNum > 1.0 ? `+${Math.round((valNum - 1) * 100)}%` : `-${Math.round((1 - valNum) * 100)}%`}
                          <span className="text-[10px] text-slate-500 font-normal ml-1">({valNum.toFixed(2)}x)</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Recent completion history log */}
        {history.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              Calibration Log
            </h4>
            <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
              {history.slice(0, 5).map((item) => {
                const ratio = item.actualMinutes / item.estimatedMinutes;
                return (
                  <div key={item.taskId} className="bg-slate-950/40 border border-slate-800/40 rounded p-2 flex items-center justify-between text-xs">
                    <div className="min-w-0">
                      <div className="text-slate-300 truncate font-sans font-medium">{item.taskTitle}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{item.category}</div>
                    </div>
                    <div className="text-right shrink-0 font-mono text-[11px]">
                      <div className="text-slate-400">{item.actualMinutes}m <span className="text-[10px] text-slate-600">/ {item.estimatedMinutes}m</span></div>
                      <span className={`text-[10px] font-bold ${ratio > 1.1 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {ratio.toFixed(1)}x
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
