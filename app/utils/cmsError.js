/**
 * CMS 後台操作失敗時，統一用這個函式轉換錯誤訊息：
 * 完整錯誤（可能包含資料表名稱、欄位、約束名稱等資料庫細節）只印在 console，
 * 畫面上一律顯示通用訊息，避免洩漏後端結構給使用者。
 */
export function toCmsErrorMessage(error) {
  console.error(error)
  return '操作失敗，請稍後再試'
}
