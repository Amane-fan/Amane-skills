import { constants, copyFileSync, mkdirSync } from 'node:fs'
import { join, basename } from 'node:path'
import { checkPath, contextPaths, currentProject, git, inWorktree } from './context.mjs'

function init() {
  const args = process.argv.slice(2)
  const share = args[0] === '--share'
  if (share) args.shift()
  if (args.length > 1 || (share && !args.length)) throw new Error('用法：node init.mjs [--share] [项目名]')
  if (!inWorktree()) throw new Error('请在 Git 工作区内运行。')
  const current = currentProject()
  const name = args[0] ?? current ?? basename(git(['rev-parse', '--show-toplevel']))
  const { base, dir, instructions } = contextPaths(name)
  if (current !== null && current !== name) throw new Error('当前仓库已有其他关联，请先核对 git config --local --get-all ai.context。')

  checkPath(base, true)
  const exists = checkPath(dir, true)
  if (exists && current === null && !share) throw new Error('同名目录已存在。请选择其他名称，确认共享时使用 --share 项目名。')
  if (share && !exists) throw new Error('指定的共享目录不存在。')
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
  if (current === null) git(['config', '--local', 'ai.context', name])
  console.log(dir)
}

try {
  init()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
