import axios, { AxiosError } from 'axios'
import type { ApiResponse } from '../types/api'

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly code?: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export const http = axios.create({
  baseURL: '/api',
  timeout: 10_000,
})

http.interceptors.response.use(
  (response) => {
    const body = response.data as Partial<ApiResponse<unknown>>
    if (typeof body?.code === 'number' && body.code !== 0) {
      throw new ApiError(body.msg || '请求失败', response.status, body.code)
    }
    return response
  },
  (error: AxiosError<ApiResponse<unknown>>) => {
    const message = error.response?.data?.msg || (error.code === 'ECONNABORTED' ? '请求超时' : error.message || '网络请求失败')
    return Promise.reject(new ApiError(message, error.response?.status, error.response?.data?.code))
  },
)

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : '未知错误'
}
