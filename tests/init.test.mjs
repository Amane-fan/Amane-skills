import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const script = fileURLToPath(new URL('../skills/amane-init/scripts/init.mjs', import.meta.url))
const template = new URL('../skills/amane-init/assets/project-instructions.md', import.meta.url)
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
  assert.deepEqual(readFileSync(file), readFileSync(template))
  writeFileSync(file, '个人规则')
  const tree = join(home, 'linked')
  git(repo, 'worktree', 'add', '--detach', tree)
  assert.equal(git(tree, 'config', '--local', '--get', 'ai.context'), 'example')
  assert.equal(init(tree), dir)
  assert.equal(readFileSync(file, 'utf8'), '个人规则')
  for (const path of [repo,tree]) assert.equal(git(path, 'status', '--porcelain'), '')
})

test('新会话从关联工作树的子目录找到已有任务，不重新初始化或重置进度', t => {
  const { home, repo, init, git } = setup(t)
  const source = join('src', 'orders.txt')
  mkdirSync(join(repo, 'src'))
  writeFileSync(join(repo, source), 'id')
  git(repo, 'add', 'src')
  git(repo, '-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'base')
  const tree = join(home, 'feature')
  git(repo, 'worktree', 'add', '--detach', tree)

  // 会话 A 在主工作树中修改了代码，尚未提交。
  const dir = init(repo, 'mall')
  const task = join('tasks', 'csv-v2')
  mkdirSync(join(dir, task))
  const plan = '---\ntitle: 订单导出二期\nstatus: in-progress\n---\n- [x] 添加金额列\n- [ ] 按状态筛选\n'
  writeFileSync(join(repo, source), 'id,cents')
  writeFileSync(join(dir, task, 'PLAN.md'), plan)
  writeFileSync(join(dir, task, 'SPEC.md'), '金额使用整数分。')

  // 会话 B 只知道自己的工作目录，未继承初始化返回的路径。
  const name = git(join(tree, 'src'), 'config', '--local', '--get-all', 'ai.context')
  const context = join(home, '.ai-context', name)
  assert.deepEqual(readFileSync(join(context, 'AGENTS.md')), readFileSync(template))
  assert.equal(readFileSync(join(context, task, 'PLAN.md'), 'utf8'), plan)
  assert.equal(readFileSync(join(context, task, 'SPEC.md'), 'utf8'), '金额使用整数分。')
  assert.equal(readFileSync(join(tree, source), 'utf8'), 'id')
  assert.equal(git(tree, 'status', '--porcelain'), '')
  assert.deepEqual(readdirSync(join(home, '.ai-context')), ['mall'])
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
