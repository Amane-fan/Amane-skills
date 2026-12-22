import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const script = fileURLToPath(new URL('../skills/amane-init/scripts/init.mjs', import.meta.url))
function setup(t) {
  const home = mkdtempSync(join(tmpdir(), 'amane-test-'))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  const env = { ...process.env, HOME: home, USERPROFILE: home, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: join(home, '.gitconfig') }
  for (const key of ['GIT_DIR','GIT_WORK_TREE','GIT_COMMON_DIR','GIT_INDEX_FILE']) delete env[key]
  function run(cwd, file, ...args) {
    return execFileSync(file, args, { cwd, env, encoding: 'utf8', stdio: 'pipe' }).trim()
  }
  assert.equal(run(home, process.execPath, '-p', 'require("os").homedir()'), home)
  const git = (cwd, ...args) => run(cwd, 'git', ...args)
  const init = (cwd, ...args) => run(cwd, process.execPath, script, ...args)
  const repo = join(home, 'example')
  git(home, 'init', '-q', repo)
  return { home, repo, init, git }
}

test('共享工作树绑定，重复初始化保留个人指令且工作区干净', t => {
  const { home, repo, init, git } = setup(t)
  git(repo, '-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'fixture', '--allow-empty')
  const dir = init(repo)
  assert.equal(dir, join(home, '.ai-context', 'example'))
  assert.deepEqual(readdirSync(dir).sort(), ['AGENTS.md','archive','tasks'])
  const file = join(dir, 'AGENTS.md')
  writeFileSync(file, '个人规则')
  const tree = join(home, 'linked')
  git(repo, 'worktree', 'add', '--detach', tree)
  assert.equal(git(tree, 'config', '--local', '--get', 'ai.context'), 'example')
  assert.equal(init(tree), dir)
  assert.equal(readFileSync(file, 'utf8'), '个人规则')
  for (const path of [repo,tree]) assert.equal(git(path, 'status', '--porcelain'), '')
})

test('拒绝同名误关联，允许明确共享，不静默改绑', t => {
  const { home, repo, init, git } = setup(t)
  const dir = init(repo, '项目-1')
  const other = join(home, 'other')
  git(home, 'init', '-q', other)
  assert.throws(() => init(other, '项目-1'), /--share/)
  assert.throws(() => git(other,'config','--local','--get','ai.context'))
  assert.equal(init(other,'--share','项目-1'), dir)
  assert.throws(() => init(other,'different'))
  assert.equal(git(other,'config','--local','--get','ai.context'), '项目-1')
})

test('拒绝非仓库、路径穿越、无效名称和不存在的共享目录', t => {
  const { home, repo, init } = setup(t)
  assert.throws(() => init(home))
  for (const name of ['..','../x','a/b','a\\b','con.txt','x.','--help','']) assert.throws(() => init(repo,name))
  assert.throws(() => init(repo,'--share','missing'))
  assert.deepEqual(readdirSync(home), ['example'])
})
