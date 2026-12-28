/**
 * 讓一段內容（top～bottom）出現在可視範圍（minTop～maxBottom）內需要捲動多少，單位 px（純函式）
 * 已經完整看得到就回傳 0；內容比可視範圍高時，優先保留頂端
 *
 * @param {{ top: number, bottom: number, minTop: number, maxBottom: number }} box 皆為相對視窗的位置
 */
export function revealDelta({ top, bottom, minTop, maxBottom }) {
  if (top < minTop) return top - minTop
  return Math.max(0, Math.min(bottom - maxBottom, top - minTop))
}
