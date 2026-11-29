/** public 底下的路徑接上 app.baseURL，部署在子路徑（例如 /case-dk/）時才不會失效 */
export const withBase = (base, path) => `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
