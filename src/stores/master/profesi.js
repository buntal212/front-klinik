import { defineStore } from 'pinia'
import { createReferenceStore } from './reference'
export const useProfesiStore = defineStore(
  'master-profesi',
  createReferenceStore('/master/profesi'),
)
