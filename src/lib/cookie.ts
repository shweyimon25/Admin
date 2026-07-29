const TOKEN_KEY = "pmo_token"

export function setToken(token: string, rememberMe = false, days = 30) {
  const expires = rememberMe
    ? (() => {
        const date = new Date()
        date.setDate(date.getDate() + days)
        return `; expires=${date.toUTCString()}`
      })()
    : ""

  document.cookie = `${TOKEN_KEY}=${token}${expires}; path=/; SameSite=Strict`
}

export function getToken(): string | null {
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${TOKEN_KEY}=`))
  return match ? match.split("=")[1] : null
}

export function removeToken() {
  document.cookie = `${TOKEN_KEY}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`
}
