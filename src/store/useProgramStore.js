// src/store/useProgramStore.js
import { create } from 'zustand';

export const useProgramStore = create((set) => ({
  filters: {
    country: '',
    fieldOfStudy: '',
    degreeType: '',
    maxBudgetUSD: '',
    minIeltsScore: '',
    search: '',
    sortBy: 'createdAt',
  },
  
  setFilters: (newFilters) =>
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    })),

  resetFilters: () =>
    set({
      filters: {
        country: '',
        fieldOfStudy: '',
        degreeType: '',
        maxBudgetUSD: '',
        minIeltsScore: '',
        search: '',
        sortBy: 'createdAt',
      },
    }),
}));