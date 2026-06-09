import { create } from "zustand";
import type { HistoryRecord } from "../types";

interface HistoryState {
  records: HistoryRecord[];
  selectedDate: string | null;
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
  fileName: string | null;
  setRecords: (records: HistoryRecord[], fileName?: string) => void;
  setSelectedDate: (date: string | null) => void;
  setSearchQuery: (query: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearAll: () => void;
}

export const useHistoryStore = create<HistoryState>((set) => ({
  records: [],
  selectedDate: null,
  searchQuery: "",
  isLoading: false,
  error: null,
  fileName: null,
  setRecords: (records, fileName) =>
    set({
      records,
      error: null,
      selectedDate: null,
      searchQuery: "",
      fileName: fileName || null,
    }),
  setSelectedDate: (date) => set({ selectedDate: date }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  clearAll: () =>
    set({
      records: [],
      selectedDate: null,
      searchQuery: "",
      isLoading: false,
      error: null,
      fileName: null,
    }),
}));
