import { defineStore } from 'pinia'

export const useAnamnesisRanapStore = defineStore('anamnesisRanap', {
  state: () => ({
    riwayat: [],
    keluhan: '',
    diagnosis: '',
  }),
  getters: {
    getRiwayat: (state) => state.riwayat,
  },
})
