import { defineStore } from 'pinia'
import { createReferenceStore } from './reference'
export const usePendidikanStore = defineStore(
  'master-pendidikan',
  createReferenceStore('/master/pendidikan'),
)
