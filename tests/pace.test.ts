import { expect, test } from 'claude-code/testing'

import { clock, fill, paceTone, span, tone, weekday } from '../hooks/register'

const H = 3_600_000
const AT = Date.parse('2026-01-01T00:00:00Z')
// A 5h window with 2.5h gone: 50% used is exactly on pace.
const half = (percentUsed: number) => ({
  kind: 'five_hour',
  percentUsed,
  resetsAt: new Date(AT + 2.5 * H).toISOString(),
})

test('limit bars are colored by pace against the reset', async () => {
  expect(paceTone(half(20), AT)).toBe('#1a7f37') // well under: dark green
  expect(paceTone(half(45), AT)).toBe('#3fb950') // on track: green
  expect(paceTone(half(55), AT)).toBe('#d4a72c') // close: yellow
  expect(paceTone(half(65), AT)).toBe('#f0883e') // over: orange
  expect(paceTone(half(90), AT)).toBe('#f85149') // way over: red
  expect(paceTone({ kind: 'spend_limit', percentUsed: 60 }, AT)).toBe('#d4a72c')
})

test('whole hours drop the decimal, days keep it', async () => {
  expect(span(12.4 * H, true)).toBe('12h')
  expect(span(12.4 * H)).toBe('12.4h')
  expect(span(76.8 * H, true)).toBe('3.2d')
})

test('reset clock times read in the local zone', async () => {
  expect(clock(new Date(2026, 0, 1, 23, 30).getTime())).toBe('11:30pm')
  expect(clock(new Date(2026, 0, 1, 0, 5).getTime())).toBe('12:05am')
  expect(clock(new Date(2026, 0, 1, 12, 0).getTime())).toBe('12pm')
  expect(span(45.5 * 60_000)).toBe('45m')
  expect(weekday(new Date(2026, 9, 31, 8, 0).getTime())).toBe('Sat')
})

test('bars tell close readings apart and never overflow', async () => {
  expect(fill(0)).toEqual({ solid: '', empty: '░░░░░░░░' })
  expect(fill(9).solid).toBe('▊')
  expect(fill(18).solid).toBe('█▌')
  expect(fill(50)).toEqual({ solid: '████', empty: '░░░░' })
  expect(fill(140)).toEqual({ solid: '████████', empty: '' })
})

test('fuller bars with no reset move up the same color scale', async () => {
  expect(tone(11)).toBe('#1a7f37')
  expect(tone(40)).toBe('#3fb950')
  expect(tone(60)).toBe('#d4a72c')
  expect(tone(75)).toBe('#f0883e')
  expect(tone(90)).toBe('#f85149')
})
