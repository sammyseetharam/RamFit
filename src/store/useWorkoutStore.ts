import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ExerciseSet {
  id: string;
  setNumber: number;
  reps: number;
  weight: number; 
  completed: boolean;
}

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  sets: ExerciseSet[];
}

export interface WorkoutSession {
  id: string;
  name: string;
  startTime: number;
  endTime?: number;
  exercises: Exercise[];
  isActive: boolean;
}

interface WorkoutStore {
  // Auth & UI State
  user: any | null;
  theme: 'light' | 'dark';
  setUser: (user: any | null) => void;
  toggleTheme: () => void;

  // Workout Session State
  activeWorkout: WorkoutSession | null;
  workoutHistory: WorkoutSession[];
  
  // Actions
  startWorkout: (name: string) => void;
  finishWorkout: () => void;
  discardWorkout: () => void;
  
  // Exercise Actions
  addExercise: (name: string, muscleGroup: string, initialSets?: number) => void;
  removeExercise: (exerciseId: string) => void;
  
  // Set Actions
  addSet: (exerciseId: string) => void;
  removeSet: (exerciseId: string, setId: string) => void;
  updateSet: (exerciseId: string, setId: string, updates: Partial<ExerciseSet>) => void;
  markSetComplete: (exerciseId: string, setId: string) => void;
  
  // Utility
  clearHistory: () => void;
}

export const useWorkoutStore = create<WorkoutStore>()(
  persist(
    (set) => ({
      // --- Initial State ---
      user: null,
      theme: 'dark',
      activeWorkout: null,
      workoutHistory: [],

      // --- Auth & UI Actions ---
      setUser: (user) => set({ user }),
      toggleTheme: () => set((state) => ({ 
        theme: state.theme === 'light' ? 'dark' : 'light' 
      })),

      // --- Session Actions ---
      startWorkout: (name) =>
        set({
          activeWorkout: {
            id: Date.now().toString(),
            name,
            startTime: Date.now(),
            exercises: [],
            isActive: true,
          },
        }),

      finishWorkout: () =>
        set((state) => {
          if (!state.activeWorkout) return state;
          const completedWorkout: WorkoutSession = {
            ...state.activeWorkout,
            endTime: Date.now(),
            isActive: false,
          };
          return {
            activeWorkout: null,
            workoutHistory: [completedWorkout, ...state.workoutHistory],
          };
        }),

      discardWorkout: () => set({ activeWorkout: null }),

      // --- Exercise Actions ---
      addExercise: (name, muscleGroup, initialSets = 3) =>
        set((state) => {
          if (!state.activeWorkout) return state;
          
          const initialExerciseSets: ExerciseSet[] = Array.from(
            { length: initialSets },
            (_, i) => ({
              id: `${Date.now()}_${i}`,
              setNumber: i + 1,
              reps: 10,
              weight: 0,
              completed: false,
            })
          );

          return {
            activeWorkout: {
              ...state.activeWorkout,
              exercises: [
                ...state.activeWorkout.exercises,
                {
                  id: Date.now().toString(),
                  name,
                  muscleGroup,
                  sets: initialExerciseSets,
                },
              ],
            },
          };
        }),

      removeExercise: (exerciseId) =>
        set((state) => {
          if (!state.activeWorkout) return state;
          return {
            activeWorkout: {
              ...state.activeWorkout,
              exercises: state.activeWorkout.exercises.filter(
                (ex) => ex.id !== exerciseId
              ),
            },
          };
        }),

      // --- Set Actions ---
      addSet: (exerciseId) =>
        set((state) => {
          if (!state.activeWorkout) return state;
          return {
            activeWorkout: {
              ...state.activeWorkout,
              exercises: state.activeWorkout.exercises.map((ex) => {
                if (ex.id === exerciseId) {
                  const nextSetNumber = ex.sets.length + 1;
                  const lastSet = ex.sets[ex.sets.length - 1];
                  return {
                    ...ex,
                    sets: [
                      ...ex.sets,
                      {
                        id: `${Date.now()}_${nextSetNumber}`,
                        setNumber: nextSetNumber,
                        reps: lastSet?.reps || 10,
                        weight: lastSet?.weight || 0,
                        completed: false,
                      },
                    ],
                  };
                }
                return ex;
              }),
            },
          };
        }),

      removeSet: (exerciseId, setId) =>
        set((state) => {
          if (!state.activeWorkout) return state;
          return {
            activeWorkout: {
              ...state.activeWorkout,
              exercises: state.activeWorkout.exercises.map((ex) => {
                if (ex.id === exerciseId) {
                  return {
                    ...ex,
                    sets: ex.sets
                      .filter((s) => s.id !== setId)
                      .map((s, idx) => ({
                        ...s,
                        setNumber: idx + 1,
                      })),
                  };
                }
                return ex;
              }),
            },
          };
        }),

      updateSet: (exerciseId, setId, updates) =>
        set((state) => {
          if (!state.activeWorkout) return state;
          return {
            activeWorkout: {
              ...state.activeWorkout,
              exercises: state.activeWorkout.exercises.map((ex) => {
                if (ex.id === exerciseId) {
                  return {
                    ...ex,
                    sets: ex.sets.map((s) =>
                      s.id === setId ? { ...s, ...updates } : s
                    ),
                  };
                }
                return ex;
              }),
            },
          };
        }),

      markSetComplete: (exerciseId, setId) =>
        set((state) => {
          if (!state.activeWorkout) return state;
          return {
            activeWorkout: {
              ...state.activeWorkout,
              exercises: state.activeWorkout.exercises.map((ex) => {
                if (ex.id === exerciseId) {
                  return {
                    ...ex,
                    sets: ex.sets.map((s) =>
                      s.id === setId ? { ...s, completed: !s.completed } : s
                    ),
                  };
                }
                return ex;
              }),
            },
          };
        }),

      clearHistory: () => set({ workoutHistory: [] }),
    }),
    {
      name: 'ramfit-storage',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist history and theme, not activeWorkout (to avoid stale data)
      // or you can persist everything for a true 'Strong' app feel
      partialize: (state) => ({ 
        workoutHistory: state.workoutHistory, 
        theme: state.theme,
        activeWorkout: state.activeWorkout 
      }),
    }
  )
);