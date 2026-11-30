export interface ProfileProgressResponse {
  streaks: number;
  sessions: number;
  workouts: number;
  minutes: number;
  weeklyDurations: number[];
  avgMinutesPerSession: number;
  avgWorkoutDayPerWeek: number;
}
