import { defineStore } from 'pinia'
import { createReferenceStore } from './reference'
export const useStatusKepegawaianStore = defineStore(
  'master-status-kepegawaian',
  createReferenceStore('/master/status-kepegawaian'),
)
