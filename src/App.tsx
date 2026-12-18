import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { HistoryPanel } from './components/HistoryPanel';
import { RaceTrack } from './components/RaceTrack';
import { RosterPanel } from './components/RosterPanel';
import { WinnerModal } from './components/WinnerModal';
import {
  RaceDuration,
  RaceHistoryItem,
  RaceResult,
  RaceSettings,
  RaceStatus,
  RacerTheme,
  Student,
} from './types/race';
import { soundEngine } from './utils/sound';
import {
  createDefaultStudents,
  createStudent,
  loadHistory,
  loadSettings,
  loadStudents,
  saveHistory,
  saveSettings,
  saveStudents,
} from './utils/storage';

type ActiveTab = 'race' | 'roster' | 'history';

interface RacerPhysics {
  progress: number;
  speedMultiplier: number;
  nextChangeAt: number;
  isBoosted: boolean;
}

export default function App() {
  const [students, setStudents] = useState<Student[]>(() => loadStudents());
  const [settings, setSettings] = useState<RaceSettings>(() => loadSettings());
  const [history, setHistory] = useState<RaceHistoryItem[]>(() => loadHistory());

  const [activeTab, setActiveTab] = useState<ActiveTab>('race');
  const [status, setStatus] = useState<RaceStatus>('IDLE');
  const [countdownValue, setCountdownValue] = useState<number | null>(null);
  const [positions, setPositions] = useState<Record<string, number>>({});
  const [boostedIds, setBoostedIds] = useState<Record<string, boolean>>({});
  const [raceResult, setRaceResult] = useState<RaceResult | null>(null);
  const [showWinnerModal, setShowWinnerModal] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [celebrationKey, setCelebrationKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const rafRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const confettiTimerRef = useRef<number | null>(null);

  const activeStudents = useMemo(
    () => students.filter((s) => s.active),
    [students]
  );

  // Sync sound engine and localStorage persistence
  useEffect(() => {
    soundEngine.setEnabled(settings.soundEnabled);
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveStudents(students);
  }, [students]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  // Listen to browser fullscreen changes
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const clearTimers = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (countdownTimerRef.current !== null) {
      window.clearTimeout(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      if (confettiTimerRef.current !== null) {
        window.clearTimeout(confettiTimerRef.current);
      }
    };
  }, [clearTimers]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be blocked inside embedded frames; ignore gracefully
    }
  };

  const resetPositionsToStart = useCallback(() => {
    clearTimers();
    setStatus('IDLE');
    setCountdownValue(null);
    setPositions({});
    setBoostedIds({});
    setRaceResult(null);
    setShowWinnerModal(false);
    setShowConfetti(false);
  }, [clearTimers]);

  const finishRace = useCallback(
    (
      participants: Student[],
      finalProgress: Record<string, number>,
      elapsedMs: number
    ) => {
      clearTimers();

      const sorted = [...participants]
        .map((student) => ({
          student,
          progress: finalProgress[student.id] ?? 0,
        }))
        .sort((a, b) => b.progress - a.progress)
        .map((item, idx) => ({
          ...item,
          rank: idx + 1,
        }));

      const winner = sorted[0]?.student;
      if (!winner) {
        setStatus('IDLE');
        return;
      }

      // Snap winner cleanly to 100%
      const clampedPositions: Record<string, number> = {};
      for (const item of sorted) {
        clampedPositions[item.student.id] =
          item.rank === 1 ? 100 : Math.min(98.5, item.progress);
      }

      setPositions(clampedPositions);
      setBoostedIds({});
      setStatus('FINISHED');
      setRaceResult({
        winner,
        standings: sorted,
        elapsedMs,
      });
      setShowWinnerModal(true);
      setShowConfetti(true);
      setCelebrationKey((k) => k + 1);
      soundEngine.playVictoryFanfare();

      if (confettiTimerRef.current !== null) {
        window.clearTimeout(confettiTimerRef.current);
      }
      confettiTimerRef.current = window.setTimeout(() => {
        setShowConfetti(false);
      }, 5500);

      // Record win & optionally exclude winner from next turn
      setStudents((prev) =>
        prev.map((s) =>
          s.id === winner.id
            ? {
                ...s,
                wins: s.wins + 1,
                active: settings.autoExcludeWinner ? false : s.active,
              }
            : s
        )
      );

      // Save to history
      const historyItem: RaceHistoryItem = {
        id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        studentId: winner.id,
        studentName: winner.name,
        studentColor: winner.color,
        timestamp: Date.now(),
        participantsCount: participants.length,
        durationSeconds: settings.duration,
      };
      setHistory((prev) => [historyItem, ...prev]);
    },
    [clearTimers, settings.autoExcludeWinner, settings.duration]
  );

  const beginRaceAnimation = useCallback(
    (participants: Student[]) => {
      if (participants.length === 0) return;

      setStatus('RACING');
      setCountdownValue(null);

      const targetMs = settings.duration * 1000;
      const baseSpeedPerMs = 100 / targetMs;

      const physics: Record<string, RacerPhysics> = {};
      for (const stu of participants) {
        physics[stu.id] = {
          progress: 0,
          speedMultiplier: 0.8 + Math.random() * 0.45,
          nextChangeAt: 250 + Math.random() * 550,
          isBoosted: false,
        };
      }

      const startTime = performance.now();
      let lastFrameTime = startTime;
      let lastStepSoundAt = 0;
      let currentLeaderId = participants[0].id;

      const frame = (now: number) => {
        const dt = Math.min(50, now - lastFrameTime);
        lastFrameTime = now;
        const elapsed = now - startTime;

        // Calculate average progress for subtle rubber-band excitement
        let sumProg = 0;
        let maxProg = 0;
        let frameLeaderId = currentLeaderId;

        for (const stu of participants) {
          const p = physics[stu.id];
          sumProg += p.progress;
          if (p.progress > maxProg) {
            maxProg = p.progress;
            frameLeaderId = stu.id;
          }
        }
        const avgProg = sumProg / participants.length;

        if (frameLeaderId !== currentLeaderId && maxProg > 12) {
          currentLeaderId = frameLeaderId;
          soundEngine.playLeadChange();
        }

        const nextPositions: Record<string, number> = {};
        const nextBoosts: Record<string, boolean> = {};
        let crossedFinish = false;

        for (const stu of participants) {
          const p = physics[stu.id];

          if (elapsed >= p.nextChangeAt) {
            // Random speed burst or slowdown for exciting unpredictable overtakes
            const roll = Math.random();
            if (roll > 0.78) {
              p.speedMultiplier = 1.42 + Math.random() * 0.48; // Turbo burst
              p.isBoosted = true;
            } else if (roll < 0.2) {
              p.speedMultiplier = 0.52 + Math.random() * 0.25; // Brief breather
              p.isBoosted = false;
            } else {
              p.speedMultiplier = 0.82 + Math.random() * 0.42;
              p.isBoosted = false;
            }
            p.nextChangeAt = elapsed + 320 + Math.random() * 620;
          }

          // Subtle mid-race rubber-band so racers stay visually competitive before final sprint
          let rubberBand = 1;
          if (elapsed < targetMs * 0.75 && participants.length > 1) {
            const gapFromAvg = p.progress - avgProg;
            if (gapFromAvg > 10) rubberBand = 0.9;
            else if (gapFromAvg < -10) rubberBand = 1.12;
          }

          const jitter = 0.92 + Math.random() * 0.16;
          p.progress += baseSpeedPerMs * p.speedMultiplier * rubberBand * jitter * dt;

          nextPositions[stu.id] = p.progress;
          nextBoosts[stu.id] = p.isBoosted;

          if (p.progress >= 100) {
            crossedFinish = true;
          }
        }

        setPositions(nextPositions);
        setBoostedIds(nextBoosts);

        if (now - lastStepSoundAt > 260) {
          lastStepSoundAt = now;
          soundEngine.playRaceStep(Math.min(1, maxProg / 100));
        }

        if (crossedFinish) {
          finishRace(participants, nextPositions, elapsed);
          return;
        }

        rafRef.current = requestAnimationFrame(frame);
      };

      rafRef.current = requestAnimationFrame(frame);
    },
    [finishRace, settings.duration]
  );

  const handleStartRace = useCallback(() => {
    if (activeStudents.length === 0) return;

    soundEngine.unlock();
    clearTimers();
    setShowWinnerModal(false);
    setShowConfetti(false);
    setRaceResult(null);
    setPositions({});
    setBoostedIds({});

    const participants = [...activeStudents];

    if (!settings.countdownEnabled) {
      soundEngine.playCountdownBeep(true);
      beginRaceAnimation(participants);
      return;
    }

    setStatus('COUNTDOWN');
    let step = 3;
    setCountdownValue(step);
    soundEngine.playCountdownBeep(false);

    const tickCountdown = () => {
      step -= 1;
      if (step > 0) {
        setCountdownValue(step);
        soundEngine.playCountdownBeep(false);
        countdownTimerRef.current = window.setTimeout(tickCountdown, 650);
      } else {
        setCountdownValue(0);
        soundEngine.playCountdownBeep(true);
        countdownTimerRef.current = window.setTimeout(() => {
          beginRaceAnimation(participants);
        }, 320);
      }
    };

    countdownTimerRef.current = window.setTimeout(tickCountdown, 650);
  }, [activeStudents, beginRaceAnimation, clearTimers, settings.countdownEnabled]);

  // Student CRUD handlers
  const handleAddStudent = (name: string) => {
    soundEngine.playClick();
    setStudents((prev) => [...prev, createStudent(name, prev.length)]);
  };

  const handleBulkImport = (names: string[], mode: 'append' | 'replace') => {
    soundEngine.playClick();
    if (mode === 'replace') {
      const created = names.map((n, idx) => createStudent(n, idx));
      setStudents(created);
      resetPositionsToStart();
    } else {
      setStudents((prev) => [
        ...prev,
        ...names.map((n, idx) => createStudent(n, prev.length + idx)),
      ]);
    }
  };

  const handleUpdateStudent = (id: string, name: string) => {
    soundEngine.playClick();
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, name } : s)));
  };

  const handleDeleteStudent = (id: string) => {
    soundEngine.playClick();
    setStudents((prev) => prev.filter((s) => s.id !== id));
  };

  const handleToggleStudentActive = (id: string) => {
    soundEngine.playClick();
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s))
    );
  };

  const handleRestoreAll = () => {
    soundEngine.playClick();
    setStudents((prev) => prev.map((s) => ({ ...s, active: true })));
    if (status === 'FINISHED') {
      resetPositionsToStart();
    }
  };

  const handleClearAll = () => {
    soundEngine.playClick();
    setStudents([]);
    resetPositionsToStart();
  };

  const handleLoadSample = () => {
    soundEngine.playClick();
    setStudents(createDefaultStudents());
    resetPositionsToStart();
  };

  const isRaceActive = status === 'COUNTDOWN' || status === 'RACING';
  const excludedCount = students.length - activeStudents.length;

  const winnerInState = raceResult
    ? students.find((s) => s.id === raceResult.winner.id)
    : undefined;
  const winnerIsCurrentlyActive = Boolean(winnerInState?.active);

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-slate-900 flex flex-col">
      <ConfettiCanvas active={showConfetti} burstKey={celebrationKey} />

      {/* Top Navigation Bar */}
      <header className="sm:sticky sm:top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:flex-nowrap sm:gap-8 sm:px-6">
          {/* Zone 1: Brand Wordmark & Teacher Credit */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('race');
            }}
            className="flex flex-col shrink-0"
          >
            <span className="font-display text-lg font-extrabold leading-tight tracking-tight text-slate-900 sm:text-xl whitespace-nowrap">
              Đường đua kì thú
            </span>
            <span className="text-xs font-medium leading-tight text-slate-600 whitespace-nowrap">
              Giáo viên: Nguyễn Thị Bích Hiệp
            </span>
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Điều hướng chính"
            className="order-3 flex w-full items-center gap-4 border-t border-slate-100 pt-2 text-xs font-semibold sm:order-none sm:w-auto sm:gap-6 sm:border-t-0 sm:pt-0 sm:text-sm"
          >
            <button
              type="button"
              onClick={() => setActiveTab('race')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'race'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Đường đua
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('roster')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'roster'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Danh sách ({students.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'history'
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Lịch sử ({history.length})
            </button>
          </nav>

          {/* Zone 3: 1 Primary Projector Utility Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Thu gọn</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Máy chiếu</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-4 sm:px-6 sm:py-6">
        {activeTab === 'history' ? (
          <div className="mx-auto max-w-3xl">
            <HistoryPanel
              history={history}
              onClearHistory={() => {
                soundEngine.playClick();
                setHistory([]);
              }}
            />
          </div>
        ) : activeTab === 'roster' ? (
          <div className="mx-auto max-w-3xl">
            <RosterPanel
              students={students}
              autoExcludeWinner={settings.autoExcludeWinner}
              isRaceActive={isRaceActive}
              onToggleAutoExclude={(val) =>
                setSettings((prev) => ({ ...prev, autoExcludeWinner: val }))
              }
              onAddStudent={handleAddStudent}
              onBulkImport={handleBulkImport}
              onUpdateStudent={handleUpdateStudent}
              onDeleteStudent={handleDeleteStudent}
              onToggleStudentActive={handleToggleStudentActive}
              onRestoreAll={handleRestoreAll}
              onClearAll={handleClearAll}
              onLoadSample={handleLoadSample}
            />
          </div>
        ) : (
          /* Default Split Classroom View: Left 70% Race Track Stage, Right 30% Roster Panel on Desktop */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Interactive Race Stage */}
            <section className="space-y-4 lg:col-span-8">
              {/* Race Control Toolbar */}
              <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                {/* Primary Start / Stop / Reset Action */}
                <div className="flex flex-wrap items-center gap-2.5">
                  {isRaceActive ? (
                    <button
                      type="button"
                      onClick={resetPositionsToStart}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-2.5 text-base font-bold text-white transition-colors hover:bg-red-700 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Square className="h-4 w-4 fill-current" />
                      Dừng cuộc đua
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={activeStudents.length === 0}
                      onClick={handleStartRace}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-2.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="h-5 w-5 fill-current" />
                      Xuất phát!
                    </button>
                  )}

                  {status === 'FINISHED' && (
                    <button
                      type="button"
                      onClick={resetPositionsToStart}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Về vạch xuất phát
                    </button>
                  )}

                  {excludedCount > 0 && !isRaceActive && (
                    <button
                      type="button"
                      onClick={handleRestoreAll}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Khôi phục danh sách ({excludedCount})
                    </button>
                  )}
                </div>

                {/* Settings Controls: Theme, Duration, Sound */}
                <div className="flex flex-wrap items-center gap-2.5">
                  {/* Vehicle Theme Segmented Control */}
                  <div
                    className="flex items-center gap-1 rounded-xl bg-slate-100 p-1"
                    role="group"
                    aria-label="Chọn nhân vật đua"
                  >
                    {(
                      [
                        { id: 'animal', label: 'Con vật' },
                        { id: 'rocket', label: 'Tên lửa' },
                        { id: 'runner', label: 'Chạy bộ' },
                      ] as { id: RacerTheme; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isRaceActive}
                        onClick={() => {
                          soundEngine.playClick();
                          setSettings((prev) => ({ ...prev, theme: opt.id }));
                        }}
                        className={`min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          settings.theme === opt.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        } disabled:opacity-60`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {/* Race Duration Segmented Control */}
                  <div
                    className="flex items-center gap-1 rounded-xl bg-slate-100 p-1"
                    role="group"
                    aria-label="Thời gian đua"
                  >
                    {([5, 8, 12] as RaceDuration[]).map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        disabled={isRaceActive}
                        onClick={() => {
                          soundEngine.playClick();
                          setSettings((prev) => ({ ...prev, duration: sec }));
                        }}
                        className={`min-h-[36px] rounded-lg px-2.5 py-1 font-mono text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          settings.duration === sec
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        } disabled:opacity-60`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>

                  {/* Sound Mute Toggle */}
                  <button
                    type="button"
                    onClick={() =>
                      setSettings((prev) => ({
                        ...prev,
                        soundEnabled: !prev.soundEnabled,
                      }))
                    }
                    aria-label={
                      settings.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'
                    }
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      settings.soundEnabled
                        ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        : 'border-slate-200 bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {settings.soundEnabled ? (
                      <>
                        <Volume2 className="h-4 w-4 text-blue-600" />
                        <span>Âm thanh</span>
                      </>
                    ) : (
                      <>
                        <VolumeX className="h-4 w-4" />
                        <span>Đã tắt</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Race Track Arena */}
              <RaceTrack
                students={activeStudents}
                totalStudentsCount={students.length}
                positions={positions}
                boostedIds={boostedIds}
                status={status}
                countdownValue={countdownValue}
                theme={settings.theme}
                winnerId={raceResult?.winner.id ?? null}
                onRestoreAll={handleRestoreAll}
                onOpenRosterTab={() => setActiveTab('roster')}
              />

              {/* Quick Classroom Summary Footnote (Clean unboxed metadata) */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-500">
                <span>
                  Dữ liệu lớp học được tự động lưu trên trình duyệt này
                </span>
                <span className="tabular-nums">
                  {activeStudents.length} sẵn sàng · {excludedCount} đã gọi ·{' '}
                  {settings.autoExcludeWinner
                    ? 'Tự động loại người thắng'
                    : 'Giữ nguyên danh sách sau mỗi lượt'}
                </span>
              </div>
            </section>

            {/* Right Sidebar: Roster Management (Visible directly on Desktop, also accessible via Tab on Mobile) */}
            <aside className="lg:col-span-4">
              <RosterPanel
                students={students}
                autoExcludeWinner={settings.autoExcludeWinner}
                isRaceActive={isRaceActive}
                onToggleAutoExclude={(val) =>
                  setSettings((prev) => ({ ...prev, autoExcludeWinner: val }))
                }
                onAddStudent={handleAddStudent}
                onBulkImport={handleBulkImport}
                onUpdateStudent={handleUpdateStudent}
                onDeleteStudent={handleDeleteStudent}
                onToggleStudentActive={handleToggleStudentActive}
                onRestoreAll={handleRestoreAll}
                onClearAll={handleClearAll}
                onLoadSample={handleLoadSample}
              />
            </aside>
          </div>
        )}
      </main>

      {/* Celebratory Winner Spotlight Modal */}
      {showWinnerModal && (
        <WinnerModal
          result={raceResult}
          theme={settings.theme}
          autoExcludeWinner={settings.autoExcludeWinner}
          winnerIsCurrentlyActive={winnerIsCurrentlyActive}
          remainingActiveCount={activeStudents.length}
          onClose={() => {
            setShowWinnerModal(false);
            setShowConfetti(false);
          }}
          onExcludeWinner={(studentId) => {
            soundEngine.playClick();
            setStudents((prev) =>
              prev.map((s) =>
                s.id === studentId ? { ...s, active: false } : s
              )
            );
          }}
          onIncludeWinner={(studentId) => {
            soundEngine.playClick();
            setStudents((prev) =>
              prev.map((s) =>
                s.id === studentId ? { ...s, active: true } : s
              )
            );
          }}
          onRaceAgain={() => {
            setShowWinnerModal(false);
            setShowConfetti(false);
            handleStartRace();
          }}
          onReplayCelebration={() => {
            soundEngine.unlock();
            setShowConfetti(true);
            setCelebrationKey((k) => k + 1);
            soundEngine.playVictoryFanfare();
            if (confettiTimerRef.current !== null) {
              window.clearTimeout(confettiTimerRef.current);
            }
            confettiTimerRef.current = window.setTimeout(() => {
              setShowConfetti(false);
            }, 5500);
          }}
        />
      )}
    </div>
  );
}
