export interface ApiResponse<T> {
  code: number
  msg: string
  data: T
  wallMs?: number
}

export interface PageResult<T> {
  total: number
  pageNum: number
  pageSize: number
  pages: number
  list: T[]
}

export type AdStatus = 1 | 2 | 3

export interface Ad {
  id: number
  advertiserId: number
  title: string
  creativeUrl: string
  categoryCode: string
  bid: string | number
  dailyBudget: string | number
  status: AdStatus
  createdAt: string
  updatedAt: string
}

export interface TargetItem {
  dimType: number
  dimValue: string
}

export interface AdDetail {
  ad: Ad
  targets: TargetItem[]
}

export interface AdQuery {
  advertiserId?: number
  status?: AdStatus
  titleLike?: string
  pageNum: number
  pageSize: number
}

export interface AdUpsertRequest {
  advertiserId?: number
  title: string
  creativeUrl: string
  categoryCode: string
  bid: string
  dailyBudget: string
  status: 1 | 2
  targets: TargetItem[]
}

export interface BidRequest {
  slotCode: string
  region: string
  age?: number
  gender?: number
  ageBucket?: string
  interests?: string
  categoryCode?: string
}

export interface BidAdInfo {
  adId: number
  advertiserId: number
  title: string
  categoryCode: string
  bid: string | number
}

export interface BidResult {
  requestId: string
  hasAd: boolean
  fallback: boolean
  winner?: BidAdInfo
  candidateCnt: number
  matchCnt: number
  topCandidates: BidAdInfo[]
  priceMode: number
  payPrice?: string | number
  cost?: {
    total?: number
    candidate?: number
    filter?: number
    sort?: number
    bill?: number
  }
}

export interface BidRunResult {
  result: BidResult
  wallMs?: number
}

export interface KafkaLagRow {
  topic: string
  partition: number
  committed: number
  end: number
  lag: number
  group?: string
}

export interface ConsumerStatus {
  paused: boolean
  running: boolean
  listenerCount: number
}

export interface HealthResponse {
  status: string
  components?: Record<string, { status: string; details?: Record<string, unknown> }>
}
