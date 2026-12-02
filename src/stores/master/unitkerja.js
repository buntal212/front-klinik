import { defineStore } from 'pinia'
import { createReferenceStore } from './reference'
export const useUnitKerjaStore = defineStore(
  'master-unit-kerja',
  createReferenceStore('/master/unit-kerja'),
)
