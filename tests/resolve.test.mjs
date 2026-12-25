import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { closeSync, existsSync, lstatSync, mkdirSync, openSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setup } from './setup.mjs'

const script = fileURLToPath(new URL('../skills/amane-init/scripts/resolve.mjs', import.meta.url))

function check(cwd, env, expected, ...args) {
  const result = spawnSync(process.execPath, [script, ...args], { cwd, env, encoding: 'utf8' })
  assert.ifError(result.error)
  assert.equal(result.stderr, '')
  assert.deepEqual(JSON.parse(result.stdout), expected)
  assert.equal(result.status, ['invalid', 'missing', 'error'].includes(expected.status) ? 1 : 0)
}

if (process.env.AMANE_TEST_CODEX_SANDBOX === '1') {
  test('Codex Linux 沙箱内可通过 Git 解析项目并加载指令', t => {
    const { home, repo, env, init } = setup(t)
    const root = init(repo, 'orders')
    const instructions = join(root, 'AGENTS.md')
    // Avoid passing a Node socket as stdout to the sandboxed process.
    const output = join(home, 'result.json')
    const fd = openSync(output, 'w')
    t.after(() => closeSync(fd))
    const result = spawnSync('codex', [
      'sandbox', '-P', ':workspace', '--', process.execPath, script, '--instructions'
    ], { cwd: repo, env, encoding: 'utf8', stdio: ['ignore', fd, 'pipe'] })
    assert.ifError(result.error)
    const stdout = readFileSync(output, 'utf8')
    assert.ok(stdout, result.stderr)
    assert.deepEqual(JSON.parse(stdout), {
      status: 'ready', project: 'orders', root, instructions,
      instructionsText: readFileSync(instructions, 'utf8')
    })
    assert.equal(result.status, 0, result.stderr)
  })
}

test('从深层目录和关联工作树解析中文项目，独立仓库不继承绑定', t => {
  const { home, repo, init, git, env } = setup(t)
  const project = '订单-1'
  const root = join(home, '.ai-context', project)
  assert.equal(init(repo, project), root)
  const expected = { status: 'ready', project, root, instructions: join(root, 'AGENTS.md') }
  check(repo, env, expected)
  git(repo, '-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'base', '--allow-empty')
  const tree = join(home, 'linked')
  git(repo, 'worktree', 'add', '--detach', tree)
  const deep = join(tree, 'src', 'nested', '中文 子目录')
  mkdirSync(deep, { recursive: true })
  check(deep, env, expected)
  const other = join(home, 'other')
  git(home, 'init', '-q', other)
  check(other, env, { status: 'unconfigured' })
  const outside = join(home, 'outside')
  mkdirSync(outside)
  check(outside, env, { status: 'outside-repository' })
  const bare = join(home, 'bare')
  git(home, 'init', '--bare', '-q', bare)
  check(bare, env, { status: 'outside-repository' })
})

function snapshot(path) {
  const stat = lstatSync(path)
  if (!stat.isDirectory()) return [stat.mtimeMs, readFileSync(path)]
  return [stat.mtimeMs, readdirSync(path).sort().map(name => [name, snapshot(join(path, name))])]
}

test('仅按需返回完整个人指令，重复解析保留配置、个人文件及未提交改动', t => {
  const { home, repo, git, env } = setup(t)
  const project = 'orders'
  git(repo, 'config', '--local', 'ai.context', project)
  const root = join(home, '.ai-context', project)
  const task = join(root, 'tasks', 'demo')
  mkdirSync(task, { recursive: true })
  mkdirSync(join(root, 'archive'))
  const instructions = join(root, 'AGENTS.md')
  const instructionsText = '# 个人规则\r\n\n  保留空白。\n'
  writeFileSync(instructions, instructionsText)
  writeFileSync(join(root, 'CONTEXT.md'), '长期知识')
  writeFileSync(join(root, 'archive', 'old.md'), '历史')
  for (const file of ['PLAN.md', 'SPEC.md', 'REVIEW.md']) writeFileSync(join(task, file), '任务')
  writeFileSync(join(repo, 'source'), 'initial')
  git(repo, 'add', 'source')
  writeFileSync(join(repo, 'source'), 'dirty')
  writeFileSync(join(repo, 'untracked'), 'local')
  const before = snapshot(home)
  const expected = { status: 'ready', project, root, instructions }
  for (let i = 0; i < 2; i++) {
    check(repo, env, expected)
    check(repo, env, { ...expected, instructionsText }, '--instructions')
  }
  assert.deepEqual(snapshot(home), before)
})

test('缺失目录不修复，已有项目不要求指令文件或任务目录', t => {
  const { home, repo, git, env } = setup(t)
  git(repo, 'config', '--local', 'ai.context', 'orders')
  const base = join(home, '.ai-context')
  const root = join(base, 'orders')
  for (const path of [base, root]) {
    check(repo, env, { status: 'missing', project: 'orders' }, '--instructions')
    assert.equal(existsSync(path), false)
    mkdirSync(path)
  }
  const ready = { status: 'ready', project: 'orders', root, instructions: null }
  check(repo, env, ready)
  check(repo, env, { ...ready, instructionsText: null }, '--instructions')
  assert.deepEqual(readdirSync(root), [])
})

test('拒绝空值、非法名称和多值，保留原绑定', t => {
  const { repo, git, env, init } = setup(t)
  for (const name of ['', '..', '../x', 'a/b', 'a\\b', 'NUL.txt', 'LPT¹', 'x.', 'x:y', 'a\nb']) {
    git(repo, 'config', '--local', 'ai.context', name)
    check(repo, env, { status: 'invalid', reason: 'invalid-project-name' })
  }
  for (const second of ['orders', 'other']) {
    git(repo, 'config', '--local', '--replace-all', 'ai.context', 'orders')
    git(repo, 'config', '--local', '--add', 'ai.context', second)
    check(repo, env, { status: 'invalid', reason: 'multiple-context-values' })
    assert.throws(() => init(repo))
    assert.equal(git(repo, 'config', '--local', '--get-all', 'ai.context'), 'orders\n' + second)
  }
})

function createLink(t, target, path, type) {
  try {
    symlinkSync(target, path, type)
    return true
  } catch (error) {
    if (!['EPERM', 'EACCES', 'ENOSYS'].includes(error.code)) throw error
    t.skip(error.message)
    return false
  }
}

for (const part of ['.ai-context', 'orders', 'AGENTS.md']) {
  for (const link of [false, true]) {
    test(`拒绝 ${part} 的${link ? '链接' : '错误类型'}，不自动替换`, t => {
      const { home, repo, git, init, env } = setup(t)
      git(repo, 'config', '--local', 'ai.context', 'orders')
      const file = part === 'AGENTS.md'
      const parent = part === '.ai-context' ? home : join(home, '.ai-context', file ? 'orders' : '')
      mkdirSync(parent, { recursive: true })
      const path = join(parent, part)
      if (link) {
        const target = join(home, 'target')
        if (file) writeFileSync(target, 'private')
        else mkdirSync(target)
        if (!createLink(t, target, path, file ? 'file' : 'junction')) return
      } else if (file) mkdirSync(path)
      else writeFileSync(path, 'keep')
      const reason = link ? 'unsafe-path' : 'invalid-file-type'
      check(repo, env, { status: 'invalid', reason }, '--instructions')
      assert.throws(() => init(repo))
      check(repo, env, { status: 'invalid', reason })
    })
  }
}

test('Git 不可用或本地配置损坏时报告运行错误', t => {
  const { home, repo, env } = setup(t)
  const isolated = { ...env }
  for (const key of Object.keys(isolated)) if (key.toUpperCase() === 'PATH') delete isolated[key]
  check(repo, { ...isolated, PATH: home }, { status: 'error' })
  writeFileSync(join(repo, '.git', 'config'), '[broken')
  check(repo, env, { status: 'error' })
})

test('按当前工作树解析，不继承其他仓库的 Git 路径或写入跟踪日志', t => {
  const { home, repo, env, git, init } = setup(t)
  init(repo, 'orders')
  const other = join(home, 'other')
  git(home, 'init', '-q', other)
  const trace = join(other, 'trace.log')
  check(other, {
    ...env, GIT_DIR: join(repo, '.git'), GIT_WORK_TREE: repo, GIT_TRACE: trace
  }, { status: 'unconfigured' })
  assert.equal(existsSync(trace), false)
})

test('AGENTS.md 重定向到目录时也拒绝加载', t => {
  const { home, repo, env, git } = setup(t)
  git(repo, 'config', '--local', 'ai.context', 'orders')
  const root = join(home, '.ai-context', 'orders')
  mkdirSync(root, { recursive: true })
  if (!createLink(t, repo, join(root, 'AGENTS.md'), 'junction')) return
  check(repo, env, { status: 'invalid', reason: 'unsafe-path' }, '--instructions')
})
