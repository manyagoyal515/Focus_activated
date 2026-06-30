import React, { useEffect, useRef, useState } from 'react';
import { BellRing, VolumeX, Volume2, ShieldAlert, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AudioAlarmControllerProps {
  isAlarmTriggered: boolean;
  onDismissAlarm: () => void;
  alarmReason: string;
}

export const AudioAlarmController: React.FC<AudioAlarmControllerProps> = ({
  isAlarmTriggered,
  onDismissAlarm,
  alarmReason
}) => {
  const [isEnabled, setIsEnabled] = useState<boolean>(true);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<number | null>(null);
  const [isPlayingSound, setIsPlayingSound] = useState<boolean>(false);

  // Function to play a synthesized warning beep
  const playBeep = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Create oscillator (the tone generator)
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      // Sound design: double sharp high-tech beep
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5 note

      // Envelopes for quick decay
      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);

      osc.start();
      osc.stop(ctx.currentTime + 0.16);
      
      // Secondary minor pitch for urgency chime
      setTimeout(() => {
        if (!isAlarmTriggered || !isEnabled) return;
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1046.5, ctx.currentTime); // C6 note
        gain2.gain.setValueAtTime(0.25, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc2.start();
        osc2.stop(ctx.currentTime + 0.16);
      }, 180);

    } catch (error) {
      console.warn("Audio Context failed to start (interaction constraints):", error);
    }
  };

  useEffect(() => {
    if (isAlarmTriggered && isEnabled) {
      setIsPlayingSound(true);
      // Play immediately
      playBeep();
      // Persistent beep cycle every 1.5 seconds
      intervalRef.current = window.setInterval(() => {
        playBeep();
      }, 1500);
    } else {
      setIsPlayingSound(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isAlarmTriggered, isEnabled]);

  const handleDismiss = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPlayingSound(false);
    onDismissAlarm();
  };

  return (
    <div>
      {/* Small Toggle in footer or sidebar */}
      <button
        onClick={() => setIsEnabled(!isEnabled)}
        className={`fixed bottom-4 right-4 z-40 p-3 rounded-full border shadow-lg transition-all duration-300 flex items-center gap-2 ${
          isEnabled 
            ? 'bg-slate-900 border-amber-500/30 text-amber-400 hover:bg-slate-800' 
            : 'bg-slate-950 border-slate-800 text-slate-500 hover:bg-slate-900'
        }`}
        title={isEnabled ? "Urgent Alarms enabled" : "Urgent Alarms muted"}
        id="alarm-toggle-btn"
      >
        {isEnabled ? <Volume2 className="w-5 h-5 animate-pulse" /> : <VolumeX className="w-5 h-5" />}
        <span className="text-xs font-mono font-medium hidden md:inline">
          {isEnabled ? 'Alarms On' : 'Alarms Off'}
        </span>
      </button>

      {/* Active Alarm Banner/Modal */}
      <AnimatePresence>
        {isAlarmTriggered && (
          <div className="fixed inset-x-0 top-0 z-50 p-4 flex justify-center pointer-events-none">
            <motion.div
              initial={{ y: -100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -100, opacity: 0 }}
              className="pointer-events-auto w-full max-w-xl bg-gradient-to-r from-red-950 to-rose-950 border-2 border-red-500 rounded-xl shadow-[0_0_30px_rgba(239,68,68,0.4)] p-5 flex flex-col md:flex-row items-center gap-4"
              id="active-alarm-banner"
            >
              <div className="p-3 bg-red-500 text-slate-950 rounded-full animate-bounce shrink-0 shadow-lg">
                <BellRing className="w-7 h-7" />
              </div>

              <div className="flex-grow text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
                  <ShieldAlert className="w-5 h-5 text-red-400" />
                  <span className="text-xs font-mono font-bold uppercase tracking-widest text-red-400">
                    URGENCY ALARM TRIGGERED
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-white mb-1 font-display leading-tight">
                  {alarmReason || "A task is critically at risk due to lack of logged progress or high optimism bias."}
                </h4>
                <p className="text-xs text-red-200/80 font-sans">
                  The Focus Agent is actively warning you. Take a single micro-action right now!
                </p>
              </div>

              <div className="flex flex-col gap-2 shrink-0 w-full md:w-auto">
                <button
                  onClick={handleDismiss}
                  className="w-full px-5 py-2.5 rounded-lg bg-red-500 hover:bg-red-400 text-slate-950 font-bold text-xs tracking-wider uppercase shadow-[0_0_15px_rgba(239,68,68,0.3)] transition"
                  id="dismiss-alarm-btn"
                >
                  DISMISS ALARM
                </button>
                <button
                  onClick={() => setIsEnabled(false)}
                  className="w-full px-4 py-1.5 rounded bg-transparent hover:bg-white/10 text-xs text-red-300 font-mono"
                  id="mute-alarms-btn"
                >
                  Mute All Audio
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
