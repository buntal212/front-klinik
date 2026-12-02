import { defineStore } from 'pinia'
import { createReferenceStore } from './reference'
export const useJabatanStore = defineStore(
  'master-jabatan',
  createReferenceStore('/master/jabatan'),
)
