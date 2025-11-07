import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { toast } from "sonner";

interface TimerSettings {
  work: number;
  break: number;
}

interface TimerContextType {
  pomodoroTime: number;
  stopwatchTime: number;
  isRunning: boolean;
  pomodoroSettings: TimerSettings;
  activeTab: "pomodoro" | "stopwatch";
  setActiveTab: (tab: "pomodoro" | "stopwatch") => void;
  setPomodoroSettings: (settings: TimerSettings) => void;
  toggleTimer: () => void;
  resetTimer: () => void;
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

const STORAGE_KEY = "productivit_timer";

// Create notification sound using Web Audio API
const playNotificationSound = () => {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.frequency.value = 800;
  oscillator.type = "sine";
  
  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.5);
  
  // Play three beeps
  setTimeout(() => {
    const osc2 = audioContext.createOscillator();
    const gain2 = audioContext.createGain();
    osc2.connect(gain2);
    gain2.connect(audioContext.destination);
    osc2.frequency.value = 800;
    osc2.type = "sine";
    gain2.gain.setValueAtTime(0.3, audioContext.currentTime);
    gain2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    osc2.start(audioContext.currentTime);
    osc2.stop(audioContext.currentTime + 0.5);
  }, 200);
  
  setTimeout(() => {
    const osc3 = audioContext.createOscillator();
    const gain3 = audioContext.createGain();
    osc3.connect(gain3);
    gain3.connect(audioContext.destination);
    osc3.frequency.value = 800;
    osc3.type = "sine";
    gain3.gain.setValueAtTime(0.3, audioContext.currentTime);
    gain3.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    osc3.start(audioContext.currentTime);
    osc3.stop(audioContext.currentTime + 0.5);
  }, 400);
};

export const TimerProvider = ({ children }: { children: ReactNode }) => {
  const [pomodoroTime, setPomodoroTime] = useState(25 * 60);
  const [stopwatchTime, setStopwatchTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [pomodoroSettings, setPomodoroSettings] = useState<TimerSettings>({ work: 25, break: 5 });
  const [activeTab, setActiveTab] = useState<"pomodoro" | "stopwatch">("pomodoro");

  // Load from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored);
      setPomodoroTime(data.pomodoroTime || 25 * 60);
      setStopwatchTime(data.stopwatchTime || 0);
      setPomodoroSettings(data.pomodoroSettings || { work: 25, break: 5 });
      setActiveTab(data.activeTab || "pomodoro");
      setIsRunning(data.isRunning || false);
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        pomodoroTime,
        stopwatchTime,
        pomodoroSettings,
        activeTab,
        isRunning,
      })
    );
  }, [pomodoroTime, stopwatchTime, pomodoroSettings, activeTab, isRunning]);

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning) {
      interval = setInterval(() => {
        if (activeTab === "pomodoro") {
          setPomodoroTime((prev) => {
            if (prev <= 1) {
              setIsRunning(false);
              playNotificationSound();
              toast.success("Pomodoro session complete! 🎉");
              return pomodoroSettings.work * 60;
            }
            return prev - 1;
          });
        } else {
          setStopwatchTime((prev) => prev + 1);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, activeTab, pomodoroSettings.work]);

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    if (activeTab === "pomodoro") {
      setPomodoroTime(pomodoroSettings.work * 60);
    } else {
      setStopwatchTime(0);
    }
  };

  return (
    <TimerContext.Provider
      value={{
        pomodoroTime,
        stopwatchTime,
        isRunning,
        pomodoroSettings,
        activeTab,
        setActiveTab,
        setPomodoroSettings,
        toggleTimer,
        resetTimer,
      }}
    >
      {children}
    </TimerContext.Provider>
  );
};

export const useTimer = () => {
  const context = useContext(TimerContext);
  if (context === undefined) {
    throw new Error("useTimer must be used within a TimerProvider");
  }
  return context;
};
