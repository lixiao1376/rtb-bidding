import { describe, expect, it } from 'vitest'
import { formatMoney, normalizeTargets, STATUS_META, toAdPayload } from './mappers'

describe('frontend DTO mappers', () => {
  it('maps backend status codes to UI metadata', () => {
    expect(STATUS_META[1].label).toBe('在投')
    expect(STATUS_META[3].tone).toBe('red')
  })

  it('normalizes target types and whitespace', () => {
    expect(normalizeTargets([{ dimType: 1, dimValue: ' 110000 ' }]))
      .toEqual([{ dimType: 1, dimValue: '110000' }])
  })

  it('creates an API-compatible ad payload', () => {
    const payload = toAdPayload({
      advertiserId: 12,
      title: ' 测试广告 ',
      creativeUrl: ' https://example.com/a.jpg ',
      categoryCode: ' travel ',
      bid: '1.2000',
      dailyBudget: '100.00',
      status: 1,
      targets: [{ dimType: 2, dimValue: ' 25-30 ' }],
    })
    expect(payload.title).toBe('测试广告')
    expect(payload.targets[0]).toEqual({ dimType: 2, dimValue: '25-30' })
  })

  it('formats money without leaking binary float representation', () => {
    expect(formatMoney('1.2', 4)).toBe('1.2000')
    expect(formatMoney(undefined)).toBe('—')
  })
})
