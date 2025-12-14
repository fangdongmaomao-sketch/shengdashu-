import { create } from 'zustand';

export type TreeState = 'SCATTERED' | 'TREE_SHAPE';

interface AppState {
  mode: TreeState;
  toggleMode: () => void;
  setMode: (mode: TreeState) => void;
}

export const useStore = create<AppState>((set) => ({
  mode: 'TREE_SHAPE',
  toggleMode: () => set((state) => ({ mode: state.mode === 'SCATTERED' ? 'TREE_SHAPE' : 'SCATTERED' })),
  setMode: (mode) => set({ mode }),
}));