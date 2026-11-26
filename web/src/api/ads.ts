import { http } from './http'
import type { AdDetail, AdQuery, AdUpsertRequest, ApiResponse, PageResult, Ad } from '../types/api'

export async function listAds(query: AdQuery): Promise<PageResult<Ad>> {
  const params = Object.fromEntries(Object.entries(query).filter(([, value]) => value !== undefined && value !== ''))
  const { data } = await http.get<ApiResponse<PageResult<Ad>>>('/admin/ad', { params })
  return data.data
}

export async function getAd(id: number): Promise<AdDetail> {
  const { data } = await http.get<ApiResponse<AdDetail>>(`/admin/ad/${id}`)
  return data.data
}

export async function createAd(payload: AdUpsertRequest): Promise<number> {
  const { data } = await http.post<ApiResponse<{ id: number }>>('/admin/ad', payload)
  return data.data.id
}

export async function updateAd(id: number, payload: AdUpsertRequest): Promise<void> {
  await http.put(`/admin/ad/${id}`, payload)
}

export async function deleteAd(id: number): Promise<void> {
  await http.delete(`/admin/ad/${id}`)
}

export async function changeAdStatus(id: number, status: 1 | 2): Promise<void> {
  await http.put(`/admin/ad/${id}/status`, undefined, { params: { status } })
}
