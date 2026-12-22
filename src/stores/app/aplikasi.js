import { defineStore } from 'pinia'

export const useAplikasiStore = defineStore('aplikasi', {
  state: () => ({
    user: {
      username: '',
      kdgroupnakes: '',
      pegawai: {},
    },
  }),
  getters: {
    getUser: (state) => state.user,
  },
})
