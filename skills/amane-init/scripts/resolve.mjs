import { readFileSync } from 'node:fs'
import { checkPath, contextPaths, currentProject, inWorktree } from './context.mjs'

function resolve() {
  const args = process.argv.slice(2)
  if (args.length > 1 || (args.length && args[0] !== '--instructions')) return { status: 'error' }
  if (!inWorktree()) return { status: 'outside-repository' }
  const project = currentProject()
  if (project === null) return { status: 'unconfigured' }
  const { base, dir, instructions } = contextPaths(project)
  if (!checkPath(base, true) || !checkPath(dir, true)) return { status: 'missing', project }
  const file = checkPath(instructions, false) ? instructions : null
  const result = { status: 'ready', project, root: dir, instructions: file }
  if (args[0] === '--instructions') result.instructionsText = file ? readFileSync(file, 'utf8') : null
  return result
}

let result
try {
  result = resolve()
} catch (error) {
  result = error.reason ? { status: 'invalid', reason: error.reason } : { status: 'error' }
}
if (['invalid', 'missing', 'error'].includes(result.status)) process.exitCode = 1
console.log(JSON.stringify(result))
