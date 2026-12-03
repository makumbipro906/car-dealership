export function getSafeInternalPath(path: string | undefined) {
  if (!path || !path.startsWith("/") || path.startsWith("//") || path.includes("\\") || /[\u0000-\u001f]/.test(path)) {
    return "/profile"
  }

  return path
}
