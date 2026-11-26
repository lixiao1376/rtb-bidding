import type { AdStatus, AdUpsertRequest, TargetItem } from '../types/api'

export const STATUS_META: Record<AdStatus, { label: string; tone: string }> = {
  1: { label: '在投', tone: 'green' },
  2: { label: '暂停', tone: 'gray' },
  3: { label: '预算耗尽', tone: 'red' },
}

export const DIMENSION_META: Record<number, string> = {
  1: '地域',
  2: '年龄段',
  3: '性别',
  4: '兴趣',
  5: '操作系统',
  6: '设备',
}

export function normalizeTargets(targets: TargetItem[]): TargetItem[] {
  return targets.map((target) => ({
    dimType: Number(target.dimType),
    dimValue: target.dimValue.trim(),
  }))
}

export function toAdPayload(form: AdUpsertRequest): AdUpsertRequest {
  return {
    ...form,
    advertiserId: form.advertiserId ? Number(form.advertiserId) : undefined,
    title: form.title.trim(),
    creativeUrl: form.creativeUrl.trim(),
    categoryCode: form.categoryCode.trim(),
    bid: String(form.bid).trim(),
    dailyBudget: String(form.dailyBudget).trim(),
    targets: normalizeTargets(form.targets),
  }
}

export function formatMoney(value: string | number | undefined, digits = 2): string {
  if (value === undefined || value === null || value === '') return '—'
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed.toFixed(digits) : '—'
}
