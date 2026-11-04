import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { GroupSession } from '../types';

interface TourGuideState {
  isCreateModalOpen: boolean;
  selectedSession: GroupSession | null;
  activeFilter: 'ALL' | 'ACTIVE' | 'COMPLETED';

  setCreateModalOpen: (open: boolean) => void;
  setSelectedSession: (session: GroupSession | null) => void;
  setActiveFilter: (filter: 'ALL' | 'ACTIVE' | 'COMPLETED') => void;
}

export const useTourGuideStore = create<TourGuideState>()(
  immer((set) => ({
    isCreateModalOpen: false,
    selectedSession: null,
    activeFilter: 'ACTIVE',

    setCreateModalOpen: (open) => {
      set((state) => {
        state.isCreateModalOpen = open;
      });
    },

    setSelectedSession: (session) => {
      set((state) => {
        state.selectedSession = session;
      });
    },

    setActiveFilter: (filter) => {
      set((state) => {
        state.activeFilter = filter;
      });
    }
  }))
);
