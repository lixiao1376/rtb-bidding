import { http } from './http'
import type { ApiResponse, BidRequest, BidResult, BidRunResult } from '../types/api'

export async function runBid(payload: BidRequest): Promise<BidRunResult> {
  const { data } = await http.post<ApiResponse<BidResult>>('/bid', payload, { timeout: 3_000 })
  return { result: data.data, wallMs: data.wallMs }
}
