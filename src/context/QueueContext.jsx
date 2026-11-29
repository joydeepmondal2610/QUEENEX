import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { playAnnouncementChime, playTurnNearAlert, announceTokenVoice } from '../utils/soundEffects';
import { calculateTokenWaitErlangC, calculateErlangC } from '../utils/erlangC';

// Campus Services aligned with Problem Statement 02: Smart Campus & Digital Services
export const CAMPUS_SERVICES = [
  {
    id: 'ADM',
    name: 'Admission & Document Verification',
    department: 'Academic Section',
    avgServiceTimeMinutes: 7,
    prefix: 'A',
    color: '#7E004B',
    bgColor: '#FDF2F8',
    borderColor: '#FBCFE8',
    icon: 'GraduationCap',
    description: 'Document check, branch allocation, enrollment verification'
  },
  {
    id: 'MED',
    name: 'Campus Health Center & Clinic',
    department: 'Medical Services',
    avgServiceTimeMinutes: 5,
    prefix: 'M',
    color: '#E11D48',
    bgColor: '#FFF1F2',
    borderColor: '#FECDD3',
    icon: 'HeartPulse',
    description: 'Doctor consultation, first aid, prescriptions, health card'
  },
  {
    id: 'ACC',
    name: 'Accounts & Scholarship Desk',
    department: 'Finance Section',
    avgServiceTimeMinutes: 6,
    prefix: 'F',
    color: '#0284C7',
    bgColor: '#F0F9FF',
    borderColor: '#BAE6FD',
    icon: 'CreditCard',
    description: 'Semester fees, tuition clearance, stipend & scholarship forms'
  },
  {
    id: 'LIB',
    name: 'Central Library Issue & Return',
    department: 'Library Services',
    avgServiceTimeMinutes: 3,
    prefix: 'L',
    color: '#059669',
    bgColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    icon: 'BookOpen',
    description: 'Book checkout, returns, fine waiver, digital library access'
  },
  {
    id: 'CAN',
    name: 'Student Cafeteria Meal Token',
    department: 'Hostel & Food Service',
    avgServiceTimeMinutes: 2,
    prefix: 'C',
    color: '#D97706',
    bgColor: '#FFFBEB',
    borderColor: '#FDE68A',
    icon: 'Utensils',
    description: 'Hostel mess coupon, daily lunch/dinner token, snack counter'
  },
  {
    id: 'IT',
    name: 'Campus IT & Wi-Fi Helpdesk',
    department: 'Computer Center',
    avgServiceTimeMinutes: 4,
    prefix: 'T',
    color: '#7C3AED',
    bgColor: '#F5F3FF',
    borderColor: '#DDD6FE',
    icon: 'Wifi',
    description: 'Campus Wi-Fi portal reset, student email ID, lab logins'
  }
];

export const INITIAL_COUNTERS = [
  {
    id: 'C1',
    name: 'Counter 1',
    label: 'Academic & Admissions',
    staffName: 'Dr. P. Sen (Admission Officer)',
    serviceIds: ['ADM', 'ACC'],
    status: 'active',
    currentTokenId: 'A-039',
    totalServedToday: 38
  },
  {
    id: 'C2',
    name: 'Counter 2',
    label: 'Medical & Health Clinic',
    staffName: 'Dr. P. Roy (MO)',
    serviceIds: ['MED'],
    status: 'active',
    currentTokenId: 'M-018',
    totalServedToday: 24
  },
  {
    id: 'C3',
    name: 'Counter 3',
    label: 'Library & Student Services',
    staffName: 'Mr. A. Sengupta',
    serviceIds: ['LIB', 'CAN'],
    status: 'active',
    currentTokenId: 'L-045',
    totalServedToday: 52
  },
  {
    id: 'C4',
    name: 'Counter 4',
    label: 'Priority Lane & IT Desk',
    staffName: 'Ms. T. Banerjee',
    serviceIds: ['IT', 'ADM', 'MED', 'ACC', 'LIB', 'CAN'],
    status: 'active',
    currentTokenId: 'A-040',
    totalServedToday: 31
  }
];

export const INITIAL_TOKENS = [
  {
    id: 'A-039',
    serviceId: 'ADM',
    studentName: 'Rohan Sharma',
    studentEmail: 'rohan.demo@jgec.ac.in',
    phoneHashed: '+91-98****1021',
    isPriority: false,
    status: 'serving',
    counterId: 'C1',
    createdAt: new Date(Date.now() - 15 * 60000).toISOString(),
    calledAt: new Date(Date.now() - 4 * 60000).toISOString(),
    estimatedWaitMinutes: 0
  },
  {
    id: 'M-018',
    serviceId: 'MED',
    studentName: 'Debarati Ghosh',
    studentEmail: 'debarati.demo@jgec.ac.in',
    phoneHashed: '+91-98****4492',
    isPriority: false,
    status: 'serving',
    counterId: 'C2',
    createdAt: new Date(Date.now() - 12 * 60000).toISOString(),
    calledAt: new Date(Date.now() - 2 * 60000).toISOString(),
    estimatedWaitMinutes: 0
  },
  {
    id: 'L-045',
    serviceId: 'LIB',
    studentName: 'Subhajit Pal',
    studentEmail: 'subhajit.demo@jgec.ac.in',
    phoneHashed: '+91-98****8811',
    isPriority: false,
    status: 'serving',
    counterId: 'C3',
    createdAt: new Date(Date.now() - 10 * 60000).toISOString(),
    calledAt: new Date(Date.now() - 1 * 60000).toISOString(),
    estimatedWaitMinutes: 0
  },
  {
    id: 'A-040',
    serviceId: 'ADM',
    studentName: 'B. Sen (Faculty / Senior)',
    studentEmail: 'bsen.demo@jgec.ac.in',
    phoneHashed: '+91-98****0034',
    isPriority: true,
    priorityReason: 'Senior Faculty Clearance',
    status: 'serving',
    counterId: 'C4',
    createdAt: new Date(Date.now() - 8 * 60000).toISOString(),
    calledAt: new Date(Date.now() - 1 * 60000).toISOString(),
    estimatedWaitMinutes: 0
  },
  {
    id: 'A-041',
    serviceId: 'ADM',
    studentName: 'Rahul Roy',
    studentEmail: 'rahul.demo@jgec.ac.in',
    phoneHashed: '+91-98****3319',
    isPriority: false,
    status: 'waiting',
    counterId: null,
    createdAt: new Date(Date.now() - 6 * 60000).toISOString(),
    estimatedWaitMinutes: 3
  },
  {
    id: 'A-042',
    serviceId: 'ADM',
    studentName: 'Joydeep Roy',
    studentEmail: 'student@jgec.ac.in',
    phoneHashed: '+91-98****5520',
    isPriority: false,
    status: 'waiting',
    counterId: null,
    createdAt: new Date(Date.now() - 4 * 60000).toISOString(),
    estimatedWaitMinutes: 6
  },
  {
    id: 'M-019',
    serviceId: 'MED',
    studentName: 'Ananya Das',
    studentEmail: 'ananya.demo@jgec.ac.in',
    phoneHashed: '+91-98****9012',
    isPriority: false,
    status: 'waiting',
    counterId: null,
    createdAt: new Date(Date.now() - 3 * 60000).toISOString(),
    estimatedWaitMinutes: 4
  },
  {
    id: 'F-012',
    serviceId: 'ACC',
    studentName: 'Priya Mukherjee',
    studentEmail: 'priya.demo@jgec.ac.in',
    phoneHashed: '+91-98****6110',
    isPriority: false,
    status: 'waiting',
    counterId: null,
    createdAt: new Date(Date.now() - 2 * 60000).toISOString(),
    estimatedWaitMinutes: 5
  }
];

const QueueContext = createContext();

export function QueueProvider({ children }) {
  const [tokens, setTokens] = useState(() => {
    try {
      const saved = localStorage.getItem('tokenflow_tokens');
      return saved ? JSON.parse(saved) : INITIAL_TOKENS;
    } catch {
      return INITIAL_TOKENS;
    }
  });

  const [counters, setCounters] = useState(() => {
    try {
      const saved = localStorage.getItem('tokenflow_counters');
      return saved ? JSON.parse(saved) : INITIAL_COUNTERS;
    } catch {
      return INITIAL_COUNTERS;
    }
  });

  const [myTokenId, setMyTokenId] = useState(() => {
    try {
      return localStorage.getItem('tokenflow_my_token') || 'A-042';
    } catch {
      return 'A-042';
    }
  });

  const [audioEnabled, setAudioEnabled] = useState(true);
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [erlangAnalytics, setErlangAnalytics] = useState([]);

  // Fetch live state from backend SQLite API
  const refreshBackendState = useCallback(async () => {
    try {
      const res = await fetch('/api/queue/state');
      if (res.ok) {
        const data = await res.json();
        if (data.tokens && data.tokens.length > 0) {
          setTokens(data.tokens);
        }
        if (data.counters && data.counters.length > 0) {
          setCounters(data.counters);
        }
        if (data.erlangAnalytics) {
          setErlangAnalytics(data.erlangAnalytics);
        }
      }
    } catch (e) {
      // Offline fallback
    }
  }, []);

  useEffect(() => {
    refreshBackendState();
    const interval = setInterval(refreshBackendState, 4000);
    return () => clearInterval(interval);
  }, [refreshBackendState]);

  // Persist to localStorage and BroadcastChannel
  const broadcastAndSave = useCallback((newTokens, newCounters) => {
    try {
      localStorage.setItem('tokenflow_tokens', JSON.stringify(newTokens));
      localStorage.setItem('tokenflow_counters', JSON.stringify(newCounters));

      const channel = new BroadcastChannel('tokenflow_queue_sync');
      channel.postMessage({
        type: 'QUEUE_UPDATE',
        tokens: newTokens,
        counters: newCounters
      });
      channel.close();
    } catch (e) {
      console.warn('Sync broadcast warning:', e);
    }
  }, []);

  // Listen for BroadcastChannel cross-tab events
  useEffect(() => {
    let channel;
    try {
      channel = new BroadcastChannel('tokenflow_queue_sync');
      channel.onmessage = (event) => {
        const { type, tokens: incomingTokens, counters: incomingCounters } = event.data;
        if (type === 'QUEUE_UPDATE') {
          if (incomingTokens) setTokens(incomingTokens);
          if (incomingCounters) setCounters(incomingCounters);
        }
      };
    } catch (e) {
      console.warn('BroadcastChannel error:', e);
    }

    return () => {
      if (channel) channel.close();
    };
  }, []);

  // =========================================================================
  // MATHEMATICAL ERLANG-C QUEUEING MODEL WAIT TIME CALCULATION
  // =========================================================================

  /**
   * Calculate Erlang-C Waiting Time Prediction for a token
   * Formulas:
   * \rho = \lambda / (c \mu)
   * P_{wait} = [ ((\lambda/\mu)^c / c!(1-\rho)) ] / [ \sum ((\lambda/\mu)^n / n!) + ... ]
   * W_q = P_{wait} / (c \mu - \lambda)
   */
  const calculateErlangCWaitETA = useCallback((tokenId, tokenList = null, counterList = null) => {
    const currentTokens = tokenList || tokens;
    const currentCounters = counterList || counters;

    const targetToken = currentTokens.find(t => t.id === tokenId);
    if (!targetToken) return 0;
    if (targetToken.status === 'serving' || targetToken.status === 'called') return 0;
    if (targetToken.status === 'completed' || targetToken.status === 'cancelled') return 0;

    const service = CAMPUS_SERVICES.find(s => s.id === targetToken.serviceId);
    const avgServiceTime = service ? service.avgServiceTimeMinutes : 5;

    const activeCountersCount = currentCounters.filter(
      c => c.status === 'active' && c.serviceIds.includes(targetToken.serviceId)
    ).length || 1;

    // Filter waiting queue for this service (Priority first)
    const waitingList = currentTokens
      .filter(t => t.status === 'waiting' && t.serviceId === targetToken.serviceId)
      .sort((a, b) => {
        if (a.isPriority && !b.isPriority) return -1;
        if (!a.isPriority && b.isPriority) return 1;
        return new Date(a.createdAt) - new Date(b.createdAt);
      });

    const position = waitingList.findIndex(t => t.id === tokenId) + 1;
    if (position <= 0) return 0;

    const prediction = calculateTokenWaitErlangC({
      position,
      avgServiceTimeMinutes: avgServiceTime,
      activeCountersCount
    });

    return prediction.minutes;
  }, [tokens, counters]);

  // Backward compatible alias
  const calculateLittleLawETA = calculateErlangCWaitETA;

  // Get full Erlang-C breakdown for UI inspections & dialogs
  const getErlangCBreakdown = useCallback((tokenId) => {
    const targetToken = tokens.find(t => t.id === tokenId);
    if (!targetToken) return null;

    const service = CAMPUS_SERVICES.find(s => s.id === targetToken.serviceId) || CAMPUS_SERVICES[0];
    const activeCountersCount = counters.filter(
      c => c.status === 'active' && c.serviceIds.includes(targetToken.serviceId)
    ).length || 1;

    const waitingList = tokens
      .filter(t => t.status === 'waiting' && t.serviceId === targetToken.serviceId)
      .sort((a, b) => {
        if (a.isPriority && !b.isPriority) return -1;
        if (!a.isPriority && b.isPriority) return 1;
        return new Date(a.createdAt) - new Date(b.createdAt);
      });

    const position = waitingList.findIndex(t => t.id === tokenId) + 1;

    return calculateTokenWaitErlangC({
      position: Math.max(1, position),
      avgServiceTimeMinutes: service.avgServiceTimeMinutes,
      activeCountersCount
    });
  }, [tokens, counters]);

  // Queue Position helper
  const getQueuePosition = useCallback((tokenId) => {
    const token = tokens.find(t => t.id === tokenId);
    if (!token) return { position: 0, totalWaiting: 0, isNext: false, isNear: false };
    if (token.status === 'serving') return { position: 0, totalWaiting: 0, isNext: false, isNear: false, isServing: true };
    if (token.status === 'called') return { position: 0, totalWaiting: 0, isNext: true, isNear: true, isCalled: true };

    const waitingList = tokens
      .filter(t => t.status === 'waiting' && t.serviceId === token.serviceId)
      .sort((a, b) => {
        if (a.isPriority && !b.isPriority) return -1;
        if (!a.isPriority && b.isPriority) return 1;
        return new Date(a.createdAt) - new Date(b.createdAt);
      });

    const pos = waitingList.findIndex(t => t.id === tokenId) + 1;
    return {
      position: pos,
      totalWaiting: waitingList.length,
      isNext: pos === 1,
      isNear: pos <= 3 && pos > 0
    };
  }, [tokens]);

  // Current token serving at a service
  const getNowServingToken = useCallback((serviceId) => {
    const activeToken = tokens.find(
      t => (t.status === 'serving' || t.status === 'called') && t.serviceId === serviceId
    );
    return activeToken ? activeToken.id : 'None';
  }, [tokens]);

  // =========================================================================
  // ACTIONS: JOIN QUEUE, CALL NEXT, SKIP, COMPLETE, RECALL, CANCEL
  // =========================================================================

  // 1. Join Queue (Generates Token & Triggers Email 2)
  const joinQueue = useCallback(async ({ serviceId, studentName, studentEmail, phone, isPriority, priorityReason }) => {
    const service = CAMPUS_SERVICES.find(s => s.id === serviceId) || CAMPUS_SERVICES[0];

    // Attempt API call to trigger real backend persistence and SMTP Email 2
    try {
      const res = await fetch('/api/queue/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId,
          studentName,
          studentEmail,
          phone,
          isPriority,
          priorityReason
        })
      });

      if (res.ok) {
        const data = await res.json();
        setMyTokenId(data.token.id);
        localStorage.setItem('tokenflow_my_token', data.token.id);
        refreshBackendState();
        return data.token;
      }
    } catch (e) {
      // Offline fallback below
    }

    // Local Fallback
    const existingSamePrefix = tokens.filter(t => t.serviceId === serviceId);
    let nextNum = 42;
    if (existingSamePrefix.length > 0) {
      const nums = existingSamePrefix.map(t => {
        const parts = t.id.split('-');
        return parseInt(parts[1], 10) || 0;
      });
      nextNum = Math.max(...nums) + 1;
    }
    const newId = `${service.prefix}-${String(nextNum).padStart(3, '0')}`;

    let phoneHashed = 'Walk-in Student';
    if (phone) {
      const clean = phone.replace(/\D/g, '');
      if (clean.length >= 4) {
        phoneHashed = `+91-${clean.slice(0, 2)}****${clean.slice(-4)}`;
      } else {
        phoneHashed = phone;
      }
    }

    const newToken = {
      id: newId,
      serviceId,
      studentName: studentName || `Student ${newId}`,
      studentEmail: studentEmail || '',
      phoneHashed,
      isPriority: !!isPriority,
      priorityReason: priorityReason || '',
      status: 'waiting',
      counterId: null,
      createdAt: new Date().toISOString(),
      estimatedWaitMinutes: 5
    };

    const updatedTokens = [...tokens, newToken];
    setTokens(updatedTokens);
    setMyTokenId(newId);
    localStorage.setItem('tokenflow_my_token', newId);
    broadcastAndSave(updatedTokens, counters);

    return newToken;
  }, [tokens, counters, broadcastAndSave, refreshBackendState]);

  // 2. Call Next Token (CRITICAL FEATURE: Dispatches Email 3 via SMTP & Voice Announcement)
  const callNextToken = useCallback(async (counterId) => {
    const counter = counters.find(c => c.id === counterId);
    if (!counter || counter.status !== 'active') return null;

    // 1. Attempt API call so backend triggers Email 3 to student!
    try {
      const res = await fetch('/api/queue/call-next', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ counterId, staffName: counter.staffName })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.token) {
          // Play sounds & announce
          if (audioEnabled) {
            playAnnouncementChime();
            if (speechEnabled) {
              announceTokenVoice(data.token.id, counter.name);
            }
          }
        }
        refreshBackendState();
        return data.token;
      }
    } catch (e) {
      // Fallback local execution below
    }

    // Local Fallback
    const eligibleWaiting = tokens
      .filter(t => t.status === 'waiting' && counter.serviceIds.includes(t.serviceId))
      .sort((a, b) => {
        if (a.isPriority && !b.isPriority) return -1;
        if (!a.isPriority && b.isPriority) return 1;
        return new Date(a.createdAt) - new Date(b.createdAt);
      });

    if (eligibleWaiting.length === 0) return null;

    const nextToken = eligibleWaiting[0];
    const nowIso = new Date().toISOString();
    const graceExpiry = new Date(Date.now() + 120 * 1000).toISOString();

    const updatedTokens = tokens.map(t => {
      if (t.id === nextToken.id) {
        return {
          ...t,
          status: 'called',
          counterId: counter.id,
          calledAt: nowIso,
          gracePeriodExpiresAt: graceExpiry
        };
      }
      return t;
    });

    const updatedCounters = counters.map(c => {
      if (c.id === counterId) {
        return {
          ...c,
          currentTokenId: nextToken.id
        };
      }
      return c;
    });

    setTokens(updatedTokens);
    setCounters(updatedCounters);
    broadcastAndSave(updatedTokens, updatedCounters);

    if (audioEnabled) {
      playAnnouncementChime();
      if (speechEnabled) {
        announceTokenVoice(nextToken.id, counter.name);
      }
    }

    return nextToken;
  }, [tokens, counters, audioEnabled, speechEnabled, broadcastAndSave, refreshBackendState]);

  // 3. Recall Token
  const recallToken = useCallback(async (tokenId, counterId) => {
    const counter = counters.find(c => c.id === counterId);
    if (!counter) return;

    try {
      await fetch('/api/queue/recall', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokenId })
      });
      refreshBackendState();
    } catch (e) {}

    if (audioEnabled) {
      playAnnouncementChime();
      if (speechEnabled) {
        announceTokenVoice(tokenId, counter.name);
      }
    }
  }, [counters, audioEnabled, speechEnabled, refreshBackendState]);

  // 4. Start serving
  const startServingToken = useCallback((tokenId) => {
    const updatedTokens = tokens.map(t => {
      if (t.id === tokenId) {
        return {
          ...t,
          status: 'serving',
          servingStartedAt: new Date().toISOString()
        };
      }
      return t;
    });
    setTokens(updatedTokens);
    broadcastAndSave(updatedTokens, counters);
  }, [tokens, counters, broadcastAndSave]);

  // 5. Complete token
  const completeToken = useCallback(async (tokenId, counterId) => {
    try {
      await fetch('/api/queue/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokenId, counterId })
      });
      refreshBackendState();
    } catch (e) {}

    const updatedTokens = tokens.map(t => {
      if (t.id === tokenId) {
        return { ...t, status: 'completed', completedAt: new Date().toISOString() };
      }
      return t;
    });

    const updatedCounters = counters.map(c => {
      if (c.id === counterId) {
        return { ...c, currentTokenId: null, totalServedToday: (c.totalServedToday || 0) + 1 };
      }
      return c;
    });

    setTokens(updatedTokens);
    setCounters(updatedCounters);
    broadcastAndSave(updatedTokens, updatedCounters);
  }, [tokens, counters, broadcastAndSave, refreshBackendState]);

  // 6. Skip token
  const skipToken = useCallback(async (tokenId, counterId) => {
    try {
      await fetch('/api/queue/skip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokenId, counterId })
      });
      refreshBackendState();
    } catch (e) {}

    const updatedTokens = tokens.map(t => {
      if (t.id === tokenId) {
        return { ...t, status: 'skipped', skippedAt: new Date().toISOString() };
      }
      return t;
    });

    const updatedCounters = counters.map(c => {
      if (c.id === counterId && c.currentTokenId === tokenId) {
        return { ...c, currentTokenId: null };
      }
      return c;
    });

    setTokens(updatedTokens);
    setCounters(updatedCounters);
    broadcastAndSave(updatedTokens, updatedCounters);
  }, [tokens, counters, broadcastAndSave, refreshBackendState]);

  // 7. Cancel token (Triggers Email 7)
  const cancelToken = useCallback(async (tokenId) => {
    try {
      await fetch('/api/queue/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokenId })
      });
      refreshBackendState();
    } catch (e) {}

    const updatedTokens = tokens.map(t => {
      if (t.id === tokenId) {
        return { ...t, status: 'cancelled', completedAt: new Date().toISOString() };
      }
      return t;
    });

    setTokens(updatedTokens);
    broadcastAndSave(updatedTokens, counters);
  }, [tokens, counters, broadcastAndSave, refreshBackendState]);

  // 8. Rejoin queue
  const rejoinQueue = useCallback((tokenId) => {
    const updatedTokens = tokens.map(t => {
      if (t.id === tokenId) {
        return {
          ...t,
          status: 'waiting',
          counterId: null,
          rejoinedAt: new Date().toISOString(),
          createdAt: new Date().toISOString()
        };
      }
      return t;
    });
    setTokens(updatedTokens);
    broadcastAndSave(updatedTokens, counters);
  }, [tokens, counters, broadcastAndSave]);

  // 9. Transfer token
  const transferToken = useCallback((tokenId, targetCounterId) => {
    const targetCounter = counters.find(c => c.id === targetCounterId);
    if (!targetCounter) return;

    const updatedTokens = tokens.map(t => {
      if (t.id === tokenId) {
        return {
          ...t,
          status: 'waiting',
          serviceId: targetCounter.serviceIds[0] || t.serviceId,
          counterId: null,
          isPriority: true,
          priorityReason: 'Transferred from previous desk'
        };
      }
      return t;
    });
    setTokens(updatedTokens);
    broadcastAndSave(updatedTokens, counters);
  }, [tokens, counters, broadcastAndSave]);

  // 10. Submit user feedback
  const submitFeedback = useCallback((tokenId, rating, comment) => {
    const updatedTokens = tokens.map(t => {
      if (t.id === tokenId) {
        return {
          ...t,
          feedbackRating: rating,
          feedbackComment: comment,
          feedbackSubmittedAt: new Date().toISOString()
        };
      }
      return t;
    });
    setTokens(updatedTokens);
    broadcastAndSave(updatedTokens, counters);
  }, [tokens, counters, broadcastAndSave]);

  // 11. Toggle counter
  const toggleCounterStatus = useCallback((counterId) => {
    const updatedCounters = counters.map(c => {
      if (c.id === counterId) {
        const next = c.status === 'active' ? 'paused' : 'active';
        return { ...c, status: next };
      }
      return c;
    });
    setCounters(updatedCounters);
    broadcastAndSave(tokens, updatedCounters);
  }, [counters, tokens, broadcastAndSave]);

  // 12. Reset demo queue
  const resetQueue = useCallback(async () => {
    try {
      await fetch('/api/queue/reset-demo', { method: 'POST' });
      refreshBackendState();
    } catch (e) {}

    setTokens(INITIAL_TOKENS);
    setCounters(INITIAL_COUNTERS);
    setMyTokenId('A-042');
    localStorage.setItem('tokenflow_my_token', 'A-042');
    broadcastAndSave(INITIAL_TOKENS, INITIAL_COUNTERS);
  }, [broadcastAndSave, refreshBackendState]);

  return (
    <QueueContext.Provider
      value={{
        tokens,
        counters,
        myTokenId,
        setMyTokenId,
        audioEnabled,
        setAudioEnabled,
        speechEnabled,
        setSpeechEnabled,
        erlangAnalytics,
        calculateErlangCWaitETA,
        calculateLittleLawETA,
        getErlangCBreakdown,
        getQueuePosition,
        getNowServingToken,
        joinQueue,
        callNextToken,
        recallToken,
        startServingToken,
        completeToken,
        skipToken,
        cancelToken,
        rejoinQueue,
        transferToken,
        submitFeedback,
        toggleCounterStatus,
        resetQueue,
        refreshBackendState
      }}
    >
      {children}
    </QueueContext.Provider>
  );
}

export function useQueue() {
  const context = useContext(QueueContext);
  if (!context) {
    throw new Error('useQueue must be used within a QueueProvider');
  }
  return context;
}
