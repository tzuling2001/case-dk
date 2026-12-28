/**
 * 倒數換算（純函式）
 */

const DAY = 86_400_000
const HOUR = 3_600_000
const MINUTE = 60_000
const SECOND = 1_000

const ZERO = { months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 }

/** 當月第幾天＋當天時間（毫秒），用來判斷是否已滿一個日曆月 */
const dayOfMonthTime = (date) => date.getUTCDate() * DAY + (date.getTime() % DAY)

/**
 * 從 from 到 to 的剩餘時間
 * - months：總月數（以 offsetHours 時區的日曆月計算，不足一個月捨去）
 * - days：總天數
 * - hours：扣掉天數後的小時 0～23
 * - minutes：扣掉小時後的分鐘 0～59
 * - seconds：扣掉分鐘後的秒數 0～59（不足一秒捨去）
 *
 * @param {number} from 毫秒 timestamp
 * @param {number} to 毫秒 timestamp
 * @param {number} [offsetHours=9] 計算日曆月用的時區，預設 KST
 */
export function diffParts(from, to, offsetHours = 9) {
  const remaining = to - from
  if (remaining <= 0) return ZERO

  const offset = offsetHours * HOUR
  const start = new Date(from + offset)
  const end = new Date(to + offset)
  const calendarMonths =
    (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + end.getUTCMonth() - start.getUTCMonth()

  return {
    months: calendarMonths - (dayOfMonthTime(end) < dayOfMonthTime(start) ? 1 : 0),
    days: Math.floor(remaining / DAY),
    hours: Math.floor((remaining % DAY) / HOUR),
    minutes: Math.floor((remaining % HOUR) / MINUTE),
    seconds: Math.floor((remaining % MINUTE) / SECOND),
  }
}
