/**
 * 重設密碼用的純函式：解析信件連結帶回來的錯誤、把 Supabase 錯誤轉成中文說明
 */

export const PASSWORD_MIN_LENGTH = 8

const RESET_ERRORS = {
  otp_expired: '連結已失效（過期或已經用過），請重新寄送',
  over_email_send_rate_limit: '寄信次數太頻繁，請稍後再試',
  over_request_rate_limit: '操作太頻繁，請稍後再試',
  same_password: '新密碼不能和舊密碼相同',
  weak_password: '密碼強度不足，請換一組更長或更複雜的密碼',
  session_not_found: '登入狀態已失效，請重新寄送連結',
}

/** 連結失效時，Supabase 會把原因放在網址的 # 後面；沒有錯誤回傳空字串 */
export function resetLinkError(hash) {
  const params = new URLSearchParams(String(hash || '').replace(/^#/, ''))
  if (!params.has('error') && !params.has('error_code')) return ''
  return RESET_ERRORS[params.get('error_code')] || '連結無法使用，請重新寄送'
}

/** 沒有對應說明的錯誤回傳空字串，由呼叫端改用通用訊息 */
export const resetErrorMessage = (error) => RESET_ERRORS[error?.code] || ''

/** 新密碼的檢查；通過回傳空字串 */
export function passwordError(password, confirmation) {
  if (password.length < PASSWORD_MIN_LENGTH) return `密碼至少需要 ${PASSWORD_MIN_LENGTH} 個字元`
  return password === confirmation ? '' : '兩次輸入的密碼不一致'
}
