export async function readAdminResponse<T>(response: Response): Promise<T> {
  const text = await response.text()
  let payload: unknown

  if (text.trim()) {
    try {
      payload = JSON.parse(text) as unknown
    } catch {
      if (response.ok) {
        throw new Error("The server returned an invalid JSON response.")
      }
    }
  }

  if (!response.ok) {
    const error =
      payload &&
      typeof payload === "object" &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : null
    throw new Error(error || `Request failed with status ${response.status}.`)
  }

  if (payload === undefined) {
    throw new Error("The server returned an empty response.")
  }

  return payload as T
}
