export const dashboardMetrics = [
  { label: '竞价请求量', value: '1,284,620', foot: '较昨日 +6.2%' },
  { label: '正常广告返回', value: '892,431', foot: '填充率 69.5%' },
  { label: '总消耗', value: '¥ 184,290.72', foot: '较昨日 +4.8%' },
  { label: '平均 / P99 耗时', value: '12 / 86 ms', foot: 'SLA 保持稳定' },
]

export const requestTrend = [468,421,386,352,408,512,586,624,601,578,562,549,534,558,571,596,612,624,618,589,562,536,502,472]
export const exposureTrend = [321,288,261,238,279,354,412,438,421,402,391,382,371,388,397,415,428,439,433,412,394,374,352,328]

export const topAds = [
  ['极光手机 · 影像旗舰预售', 100, '¥31,240'],
  ['云图游戏 · 新赛季预约', 86, '¥26,880'],
  ['启明学堂 · 考研全程班', 77, '¥24,150'],
  ['简家家居 · 秋季新品', 64, '¥19,870'],
  ['沸点咖啡 · 门店券包', 53, '¥16,420'],
] as const

export const demoBidLogs = [
  { requestId:'RTB-20261126-7F3A91', adId:2, advertiserId:2, slot:'slot-01', region:'110000', candidates:9, price:'1.89', fallback:false, totalMs:12, time:'2026-11-26 11:24:31' },
  { requestId:'RTB-20261126-7F3A88', adId:44, advertiserId:44, slot:'slot-01', region:'310000', candidates:11, price:'2.12', fallback:false, totalMs:14, time:'2026-11-26 11:24:18' },
  { requestId:'RTB-20261126-7F3A72', adId:999999, advertiserId:0, slot:'slot-02', region:'650000', candidates:0, price:'—', fallback:true, totalMs:9, time:'2026-11-26 11:24:06' },
  { requestId:'RTB-20261126-7F3A61', adId:81, advertiserId:31, slot:'slot-01', region:'310000', candidates:8, price:'1.74', fallback:false, totalMs:11, time:'2026-11-26 11:23:52' },
  { requestId:'RTB-20261126-7F3A5C', adId:168, advertiserId:18, slot:'slot-03', region:'110000', candidates:12, price:'2.21', fallback:false, totalMs:16, time:'2026-11-26 11:23:41' },
]

export const demoBilling = [
  { eventId:'evt-9f21c0a3e7', adId:2, advertiserId:2, price:'1.8900', time:'2026-11-26 11:24:31' },
  { eventId:'evt-9f21c09b12', adId:44, advertiserId:44, price:'2.1200', time:'2026-11-26 11:24:18' },
  { eventId:'evt-9f21c08d44', adId:81, advertiserId:31, price:'1.7400', time:'2026-11-26 11:23:52' },
  { eventId:'evt-9f21c07f90', adId:168, advertiserId:18, price:'2.2100', time:'2026-11-26 11:23:41' },
  { eventId:'evt-9f21c06c25', adId:96, advertiserId:46, price:'1.4600', time:'2026-11-26 11:23:27' },
]
