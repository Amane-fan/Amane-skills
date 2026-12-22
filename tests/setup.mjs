import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const script = fileURLToPath(new URL('../skills/amane-init/scripts/init.mjs', import.meta.url))

export function setup(t) {
  const home = mkdtempSync(join(tmpdir(), 'amane 测试-'))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  const env = { ...process.env }
  for (const key of Object.keys(env)) {
    if (/^GIT_/i.test(key)) delete env[key]
  }
  Object.assign(env, {
    HOME: home, USERPROFILE: home, GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_GLOBAL: join(home, '.gitconfig'), GIT_CEILING_DIRECTORIES: home
  })
  function run(cwd, file, ...args) {
    return execFileSync(file, args, { cwd, env, encoding: 'utf8', stdio: 'pipe' }).trim()
  }
  assert.equal(run(home, process.execPath, '-p', 'require("os").homedir()'), home)
  const git = (cwd, ...args) => run(cwd, 'git', ...args)
  const init = (cwd, ...args) => run(cwd, process.execPath, script, ...args)
  const repo = join(home, 'example')
  git(home, 'init', '-q', repo)
  return { home, repo, init, git, env }
}
