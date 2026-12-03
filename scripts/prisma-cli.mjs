import { readFileSync } from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const envPath = path.join(root, "apps", "web", ".env.local")
const prismaCli = path.join(root, "node_modules", "prisma", "build", "index.js")

try {
  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*(DATABASE_URL|DIRECT_URL)\s*=\s*(.*?)\s*$/)
    if (!match || process.env[match[1]]) continue

    const value = match[2].replace(/^(['"])(.*)\1$/, "$2")
    process.env[match[1]] = value
  }
} catch (error) {
  if (error.code !== "ENOENT") throw error
}

const result = spawnSync(
  process.execPath,
  [prismaCli, ...process.argv.slice(2), "--schema", path.join(root, "prisma", "schema.prisma")],
  { cwd: root, env: process.env, stdio: "inherit" },
)

if (result.error) throw result.error
process.exit(result.status ?? 1)
