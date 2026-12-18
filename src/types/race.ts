export type RacerTheme = 'animal' | 'rocket' | 'runner';

export type RaceDuration = 5 | 8 | 12;

export type RaceStatus = 'IDLE' | 'COUNTDOWN' | 'RACING' | 'FINISHED';

export interface Student {
  id: string;
  name: string;
  color: string;
  active: boolean; // true = sẵn sàng đua, false = đã loại khỏi lượt tiếp theo
  wins: number;
}

export interface RaceHistoryItem {
  id: string;
  studentId: string;
  studentName: string;
  studentColor: string;
  timestamp: number;
  participantsCount: number;
  durationSeconds: number;
}

export interface RaceSettings {
  duration: RaceDuration;
  autoExcludeWinner: boolean;
  soundEnabled: boolean;
  theme: RacerTheme;
  countdownEnabled: boolean;
}

export interface RaceResult {
  winner: Student;
  standings: {
    student: Student;
    progress: number;
    rank: number;
  }[];
  elapsedMs: number;
}
