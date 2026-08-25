import React, { createContext, useContext, useState, useEffect } from 'react';
import { TimeLog } from '../types';
import api from '../api/client';

interface TimerContextType {
  activeTimer: TimeLog | null;
  elapsedSeconds: number;
  startTimer: (projectId?: number, taskId?: number, memo?: string) => Promise<void>;
  stopTimer: () => Promise<void>;
  refreshTimer: () => Promise<void>;
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

export const TimerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTimer, setActiveTimer] = useState<TimeLog | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const refreshTimer = async () => {
    try {
      const res = await api.get('/timelogs/active_timer/');
      if (res.data && res.data.id) {
        setActiveTimer(res.data);
        const startTime = new Date(res.data.start_time).getTime();
        const now = new Date().getTime();
        setElapsedSeconds(Math.floor((now - startTime) / 1000));
      } else {
        setActiveTimer(null);
        setElapsedSeconds(0);
      }
    } catch (err) {
      setActiveTimer(null);
    }
  };

  useEffect(() => {
    refreshTimer();
  }, []);

  useEffect(() => {
    let interval: any = null;
    if (activeTimer) {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setElapsedSeconds(0);
    }
    return () => clearInterval(interval);
  }, [activeTimer]);

  const startTimer = async (projectId?: number, taskId?: number, memo?: string) => {
    try {
      const payload: any = {
        memo: memo || 'Started via Web Client',
        start_time: new Date().toISOString(),
      };
      if (projectId) payload.project = projectId;
      if (taskId) payload.task = taskId;

      const res = await api.post('/timelogs/', payload);
      setActiveTimer(res.data);
      setElapsedSeconds(0);
      window.dispatchEvent(new Event('refreshData'));
    } catch (err) {
      console.error('Failed to start timer', err);
    }
  };

  const stopTimer = async () => {
    if (!activeTimer) return;
    try {
      await api.post(`/timelogs/${activeTimer.id}/stop_timer/`);
      setActiveTimer(null);
      setElapsedSeconds(0);
      window.dispatchEvent(new Event('refreshData'));
    } catch (err) {
      console.error('Failed to stop timer', err);
    }
  };

  return (
    <TimerContext.Provider value={{ activeTimer, elapsedSeconds, startTimer, stopTimer, refreshTimer }}>
      {children}
    </TimerContext.Provider>
  );
};

export const useTimer = () => {
  const context = useContext(TimerContext);
  if (!context) throw new Error('useTimer must be used within TimerProvider');
  return context;
};
