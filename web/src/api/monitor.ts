import { http } from './http'
import type { ApiResponse, ConsumerStatus, HealthResponse, KafkaLagRow } from '../types/api'

export const CONSUMER_GROUPS = ['hourly-preagg', 'billing-recon', 'freq-antifraud'] as const

export async function getHealth(): Promise<HealthResponse> {
  const { data } = await http.get<HealthResponse>('/actuator/health')
  return data
}

export async function getConsumerStatus(): Promise<ConsumerStatus> {
  const { data } = await http.get<ApiResponse<ConsumerStatus>>('/admin/consumer/status')
  return data.data
}

export async function getAllLag(): Promise<KafkaLagRow[]> {
  const groups = await Promise.all(CONSUMER_GROUPS.map(async (group) => {
    const { data } = await http.get<ApiResponse<KafkaLagRow[]>>('/admin/kafka/lag', { params: { group } })
    return data.data.map((row) => ({ ...row, group }))
  }))
  return groups.flat()
}

export async function pauseConsumers(): Promise<void> {
  await http.post('/admin/consumer/pause')
}

export async function resumeConsumers(): Promise<void> {
  await http.post('/admin/consumer/resume')
}
