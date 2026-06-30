import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Sparkles, Send, HelpCircle, AudioLines, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserMode } from '../types';

interface VoiceInputWidgetProps {
  userMode: UserMode;
  onTaskDraftCreated: (draft: {
    title: string;
    description: string;
    category: string;
    estimatedMinutes: number;
  }) => void;
}

export const VoiceInputWidget: React.FC<VoiceInputWidgetProps> = ({
  userMode,
  onTaskDraftCreated
}) => {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [showHelper, setShowHelper] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check if Speech Recognition is supported in the browser
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            currentTranscript += event.results[i][0].transcript + ' ';
          }
        }
        if (currentTranscript) {
          setTranscript(prev => (prev + ' ' + currentTranscript).trim());
        }
      };

      rec.onerror = (event: any) => {
        console.error("Speech Recognition Error:", event.error);
        if (event.error === 'not-allowed') {
          setErrorMsg("Microphone permission denied. Using high-agency text input instead.");
        } else {
          setErrorMsg(`Voice Error: ${event.error}. Feel free to type your voice notes below.`);
        }
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const startRecording = () => {
    setErrorMsg(null);
    if (recognitionRef.current) {
      try {
        setTranscript('');
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error("Start speech failed:", err);
        setErrorMsg("Failed to start speech recognition. You can type directly in the box.");
      }
    } else {
      setIsRecording(true);
      // Fallback: simulate voice recording
      setTranscript("Checking microphone... Dictate your task or type standard brain dump below!");
      setTimeout(() => {
        if (isRecording) {
          setTranscript("Write a biology research paper on cell structure by next Friday, probably takes around 3 hours.");
          setIsRecording(false);
        }
      }, 3000);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleParseTranscript = async () => {
    if (!transcript.trim()) return;
    
    setIsProcessing(true);
    setErrorMsg(null);
    try {
      const response = await fetch("/api/ai/transcribe-voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcriptSuggestion: transcript,
          userMode: userMode
        })
      });

      if (!response.ok) {
        throw new Error("Failed to parse voice details via Gemini");
      }

      const data = await response.json();
      if (data.title) {
        onTaskDraftCreated(data);
        setTranscript('');
        // Alert/toast success
      } else {
        throw new Error("No structured task could be extracted.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to process task. Please try again or type clearly.");
    } finally {
      setIsProcessing(false);
    }
  };

  const samplePrompts = {
    student: "e.g., 'i need to finish my history essay by Friday, it will probably take me 3 hours and is super heavy.'",
    professional: "e.g., 'prepare the slide deck for client meeting tomorrow afternoon. should take about 90 minutes.'",
    entrepreneur: "e.g., 'draft investor pitch deck slides, needs to be done by next Wednesday, roughly 4 hours estimated.'"
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 shadow-xl" id="voice-input-widget">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-display font-bold text-slate-300 flex items-center gap-2">
          <AudioLines className="w-4 h-4 text-amber-400" />
          Quick Voice Brain Dump
        </h3>
        <button
          onClick={() => setShowHelper(!showHelper)}
          className="text-slate-500 hover:text-slate-300 transition"
          title="Voice Command Help"
          id="voice-help-toggle"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>

      <AnimatePresence>
        {showHelper && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-3 text-xs bg-slate-950/60 border border-slate-800/80 rounded-lg p-3 text-slate-400 font-sans space-y-2 leading-relaxed"
          >
            <p className="font-semibold text-slate-300 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              Agentic Parsing Mode
            </p>
            <p>
              Click the microphone to speak, or write naturally in the box. Our AI will automatically extract the task title, description, category, and compute a smart time estimate.
            </p>
            <div className="p-2 bg-slate-900 rounded font-mono text-[11px]">
              <span className="text-amber-400 font-bold">Try saying: </span>
              {samplePrompts[userMode]}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`p-4 rounded-full flex items-center justify-center transition-all shrink-0 ${
              isRecording
                ? 'bg-red-500 text-white animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.4)]'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md hover:scale-105'
            }`}
            id="mic-record-btn"
          >
            {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <div className="flex-grow">
            <textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={`Dictate or type messy notes... ${samplePrompts[userMode]}`}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 px-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500/50 resize-none h-14"
              id="voice-transcript-input"
            />
          </div>
        </div>

        {isRecording && (
          <div className="flex items-center gap-2 px-1 text-[11px] font-mono text-red-400">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            <span>Listening to your thought stream... Click Mic to finish speaking.</span>
          </div>
        )}

        {errorMsg && (
          <div className="text-[11px] font-mono text-rose-400 flex items-start gap-1.5 p-2 bg-rose-500/5 border border-rose-500/20 rounded">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex justify-end gap-2 mt-1">
          {transcript.trim() && (
            <button
              onClick={() => setTranscript('')}
              className="px-3 py-1.5 rounded text-[11px] font-mono text-slate-500 hover:text-slate-300"
              id="clear-transcript-btn"
            >
              Clear
            </button>
          )}
          <button
            onClick={handleParseTranscript}
            disabled={isProcessing || !transcript.trim()}
            className={`flex items-center gap-1 px-4 py-1.5 rounded text-[11px] font-mono font-semibold transition ${
              !transcript.trim()
                ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                : 'bg-amber-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500 hover:text-slate-950'
            }`}
            id="parse-transcript-btn"
          >
            {isProcessing ? (
              <>
                <span className="w-3 h-3 border-2 border-amber-300 border-t-transparent rounded-full animate-spin mr-1" />
                Parsing...
              </>
            ) : (
              <>
                <Send className="w-3 h-3" />
                Parse Voice Task
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
