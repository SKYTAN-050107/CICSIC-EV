import api from './client'
import { mockApi } from './mockApi'

const useMockByEnv = String(import.meta.env.VITE_FORCE_MOCK || '').toLowerCase() === 'true'

async function callWithFallback(apiCall, mockCall) {
  if (useMockByEnv) {
    const data = await mockCall()
    return { ...data, __source: 'mock' }
  }

  try {
    const { data } = await apiCall()
    return { ...data, __source: 'api' }
  } catch {
    const data = await mockCall()
    return { ...data, __source: 'mock' }
  }
}

export const gateway = {
  health: () => callWithFallback(() => api.get('/health'), () => mockApi.health()),
  getFleetSummary: () => callWithFallback(() => api.get('/fleet/summary'), () => mockApi.getFleetSummary()),
  getFleetAlerts: () => callWithFallback(() => api.get('/fleet/alerts'), () => mockApi.getFleetAlerts()),
  getBattery: (cellId) => callWithFallback(() => api.get(`/battery/${cellId}`), () => mockApi.getBattery(cellId)),
  getBatteryRisk: (cellId) => callWithFallback(() => api.get(`/battery/${cellId}/risk`), () => mockApi.getBatteryRisk(cellId)),
  getBatteryScorecard: (cellId) => callWithFallback(() => api.get(`/battery/${cellId}/scorecard`), () => mockApi.getBatteryScorecard(cellId)),
  getInsuranceQuote: (cellId) => callWithFallback(() => api.get(`/battery/${cellId}/insurance-quote`), () => mockApi.getInsuranceQuote(cellId)),
  getInsurancePackages: (cellId) => callWithFallback(() => api.get(`/battery/${cellId}/insurance-packages`), () => mockApi.getInsurancePackages(cellId)),
  getMetrics: () => callWithFallback(() => api.get('/metrics'), () => mockApi.getMetrics()),
  predictBatch: (payload) => callWithFallback(() => api.post('/predict/batch', payload), () => mockApi.predictBatch(payload)),
  uploadCsv: async (file) => {
    if (useMockByEnv) {
      const data = await mockApi.uploadCsv(file)
      return { ...data, __source: 'mock' }
    }

    try {
      const formData = new FormData()
      formData.append('file', file)
      const { data } = await api.post('/upload', formData)
      return { ...data, __source: 'api' }
    } catch {
      const data = await mockApi.uploadCsv(file)
      return { ...data, __source: 'mock' }
    }
  },
}
