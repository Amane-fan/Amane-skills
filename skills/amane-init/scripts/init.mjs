import { spawnSync } from 'node:child_process'
import { constants, copyFileSync, mkdirSync, lstatSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, basename } from 'node:path'

function git(args, optional = false) {
  const result = spawnSync('git', args, { encoding: 'utf8' })
  if (result.error) throw result.error
  if (optional && result.status === 1 && !result.stderr) return null
  if (result.status !== 0) throw new Error(result.stderr.trim() || 'Git 命令执行失败')
  return result.stdout.replace(/\r?\n$/, '')
}

function checkPath(path, directory) {
  const stat = lstatSync(path, { throwIfNoEntry: false })
  if (stat && !(directory ? stat.isDirectory() : stat.isFile())) {
    throw new Error('路径类型错误或存在链接，已停止：' + path)
  }
  return Boolean(stat)
}

function init() {
  const args = process.argv.slice(2)
  const share = args[0] === '--share'
  if (share) args.shift()
  if (args.length > 1 || (share && !args.length)) throw new Error('用法：node init.mjs [--share] [项目名]')
  const root = git(['rev-parse', '--show-toplevel'])
  const key = 'ai.context'
  const current = git(['config', '--local', '--get-all', key], true)
  const name = args[0] ?? current ?? basename(root)
  if (!/^[\p{L}\p{N}_][\p{L}\p{N}_.-]*$/u.test(name) || name.endsWith('.') ||
      /^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])(\.|$)/i.test(name)) {
    throw new Error('请指定单个有效项目名，使用文字、数字、下划线、连字符或点。')
  }
  if (current !== null && current !== name) throw new Error('当前仓库已有其他关联，请先核对 git config --local --get-all ai.context。')

  const base = join(homedir(), '.ai-context')
  const dir = join(base, name)
  checkPath(base, true)
  const exists = checkPath(dir, true)
  if (exists && current === null && !share) throw new Error('同名目录已存在。请选择其他名称，确认共享时使用 --share 项目名。')
  if (share && !exists) throw new Error('指定的共享目录不存在。')
  const instructions = join(dir, 'AGENTS.md')
  const hasInstructions = checkPath(instructions, false)
  const folders = ['tasks', 'archive'].map(part => join(dir, part))
  for (const folder of folders) checkPath(folder, true)

  mkdirSync(base, { recursive: true })
  if (!exists) mkdirSync(dir)
  for (const folder of folders) mkdirSync(folder, { recursive: true })
  if (!hasInstructions) {
    const template = new URL('../assets/project-instructions.md', import.meta.url)
    copyFileSync(template, instructions, constants.COPYFILE_EXCL)
  }
  if (current === null) git(['config', '--local', key, name])
  console.log(dir)
}

try {
  init()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
