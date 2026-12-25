import { spawnSync } from 'node:child_process'
import { lstatSync } from 'node:fs'
import { homedir } from 'node:os'
import { isAbsolute, join } from 'node:path'

export function git(args, { probe = false, optional = false } = {}) {
  // Discover the worktree from cwd and keep Git tracing out of the checkout.
  const env = { ...process.env, LC_ALL: 'C' }
  for (const key of Object.keys(env)) {
    if (/^GIT_(DIR$|WORK_TREE$|COMMON_DIR$|IMPLICIT_WORK_TREE$|TRACE)/i.test(key)) delete env[key]
  }
  // Git needs no input. Closing a piped stdin can fail with EPERM in Codex's Linux sandbox.
  const result = spawnSync('git', args, {
    encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'pipe']
  })
  if (result.error) throw result.error
  const { status, stdout, stderr } = result
  if (optional && status === 1 && !stderr && !stdout) return null
  if (probe && status === 128 && /^fatal: not a git repository \(or any (?:of the )?parent/.test(stderr)) return null
  if (status !== 0 || stderr) throw new Error(stderr.trim() || 'Git 命令执行失败')
  return stdout.replace(/\r?\n$/, '')
}

export function inWorktree() {
  const value = git(['rev-parse', '--is-inside-work-tree'], { probe: true })
  if (value === null || value === 'false') return false
  if (value !== 'true') throw new Error('无法识别 Git 工作区')
  return true
}

function invalid(reason, message) {
  throw Object.assign(new Error(message), { reason })
}

export function currentProject() {
  // NUL separates values without treating embedded newlines as extra bindings.
  const raw = git(['config', '--local', '--null', '--get-all', 'ai.context'], { optional: true })
  if (raw === null) return null
  if (!raw.endsWith('\0')) throw new Error('无法读取 Git 配置')
  const values = raw.slice(0, -1).split('\0')
  if (values.length !== 1) invalid('multiple-context-values', '请只配置一个 ai.context。')
  return validateName(values[0])
}

function validateName(name) {
  if (!/^[\p{L}\p{N}_][\p{L}\p{N}_.-]*$/u.test(name) || name.endsWith('.') ||
      /^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])(\.|$)/i.test(name)) {
    invalid('invalid-project-name', '请指定单个有效项目名，使用文字、数字、下划线、连字符或点。')
  }
  return name
}

export function contextPaths(name) {
  const home = homedir()
  if (!isAbsolute(home)) throw new Error('无法确定用户目录')
  const base = join(home, '.ai-context')
  const dir = join(base, validateName(name))
  return { base, dir, instructions: join(dir, 'AGENTS.md') }
}

export function checkPath(path, directory) {
  let stat
  try {
    stat = lstatSync(path)
  } catch (error) {
    if (error.code === 'ENOENT') return false
    throw error
  }
  if (stat.isSymbolicLink()) invalid('unsafe-path', '路径存在链接，已停止：' + path)
  if (!(directory ? stat.isDirectory() : stat.isFile())) {
    invalid('invalid-file-type', '路径类型错误，已停止：' + path)
  }
  return true
}
