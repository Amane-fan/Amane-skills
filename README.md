# Amane Skills

在多人协作仓库里使用个人 AI 工作流。六个 Skill 共用 Git 本地项目标识，把需求、计划和长期知识放在用户目录。同一仓库的多个 worktree 可以直接接续任务。

## Installation

个人上下文的初始化和解析需要 Git 和 Node.js 20+，仅使用内置模块。其他五个 Skill 可以独立安装。需要个人持久化时，一并安装完整的 `amane-init` 目录。按需将 `skills/` 下的完整子目录复制到 `~/.agents/skills/`。从本仓库根目录首次安装时，可在 PowerShell 执行以下命令。已有同名目录会跳过。

```powershell
$target = Join-Path $HOME '.agents/skills'
New-Item -ItemType Directory -Path $target -Force | Out-Null
Get-ChildItem -Directory ./skills | ForEach-Object {
    $destination = Join-Path $target $_.Name
    if (-not (Test-Path -LiteralPath $destination)) {
        Copy-Item -LiteralPath $_.FullName -Destination $destination -Recurse
    }
}
```

也可以使用支持标准 SKILL.md 目录的安装工具，选择用户级安装和复制模式。保留每个 Skill 内的 agents、assets、references 和 scripts 子目录。安装后重新启动会话。

**升级已有安装**时，先保留本地定制，再更新已安装的 Skill 目录。上面的首次安装命令会跳过旧版本。确保 `amane-init/scripts/` 包含 `init.mjs`、`resolve.mjs` 和共用的 `context.mjs`。用下方片段替换原有手动查询指令并重启会话。原有 Git 绑定、个人指令和任务目录直接沿用，无需迁移或重新初始化。需要补充旧版个人指令时，可手动合并模板中的 Project Knowledge 和 Tasks 两节。

可选搭配 [Matt Pocock Skills](https://github.com/mattpocock/skills) 中的 grill-me、grilling、handoff、tdd 和 diagnosing-bugs，分别用于讨论、交接、测试和排错。原版独立安装，交接文件仍由 handoff 写入系统临时目录。本项目借鉴了 Matt 的纵向任务拆分、行为测试和双维度审查方法。

## Global Instructions

将下方中文片段合并到使用中的 Agent 全局指令，保留原有内容。采用默认配置时，文件位置如下。

| Agent | 用户级文件 |
| --- | --- |
| Codex | `~/.codex/AGENTS.md` |
| Pi | `~/.pi/agent/AGENTS.md` |
| OpenCode | `~/.config/opencode/AGENTS.md` |

如果 Codex 已有全局 AGENTS.override.md，请合并到实际生效的文件。这里的指令依赖 Agent 遵循，无法强制限制查询次数。

```markdown
## 个人项目上下文

在 Git 仓库中开始开发任务时，从当前工作树执行
`node "$HOME/.agents/skills/amane-init/scripts/resolve.mjs" --instructions`。
同一会话按仓库复用结果，初始化成功后立即重新解析并替换旧结果。

- ready 时使用 root，遵循 instructionsText（如有），团队规范优先。
- unconfigured 或 outside-repository 时正常工作，不自动初始化。
- invalid、missing 或 error 时提示异常，暂停使用个人上下文。
- 解析器不可用时正常工作，不扫描或猜测路径，不把个人文档写入工作区。
```

上面的命令适用于 PowerShell 和 Bash、Zsh 等 Shell。双引号保留路径中的空格并允许展开 `$HOME`。Windows cmd.exe 请改用 `node "%USERPROFILE%\.agents\skills\amane-init\scripts\resolve.mjs" --instructions`。自定义安装时，将全局片段和下方示例中的脚本路径替换为实际安装位置的绝对路径，保留双引号。使用独立 Skill 时也可在会话中明确指定解析器位置。

## Usage

在目标仓库里明确调用 `amane-init`。例如在 Codex 中输入「$amane-init 使用项目名 orders」。默认使用仓库根目录名，也可以指定简短的项目名。只需初始化一次。其他 Agent 可通过各自的 Skill 选择器调用。

| Skill | 示例请求 | 结果 |
| --- | --- | --- |
| amane-init | 为这个仓库初始化个人上下文 | 写入本地 ai.context，创建外部目录及中文 AGENTS.md |
| amane-explore | 追踪订单导出请求的数据流 | 只读分析，结论留在对话 |
| amane-plan | 给订单导出增加筛选功能，先制定方案 | 生成 PLAN.md，按需生成 SPEC.md，默认等待确认 |
| amane-implement | 按 export-orders 计划实施 | 逐步验证、更新进度和自动审查，不自动提交 |
| amane-review | 审查相对 main 的改动 | 分别报告 Standards 和 Spec，默认只读 |
| amane-remember | 记住订单金额使用整数分存储 | 经确认后更新长期知识 |

个人规则可在外部 AGENTS.md 中修改。普通开发无需先规划，未初始化的项目也可直接探索、实现和审查。无法持久化时，计划保留在对话中。仅明确要求保存的知识进入 CONTEXT.md。

### 独立解析

在目标工作树的任意子目录执行。第一条命令只定位路径，第二条同时加载个人指令。两者都只读，不初始化、不修复，也不写缓存。

```sh
node "$HOME/.agents/skills/amane-init/scripts/resolve.mjs"
node "$HOME/.agents/skills/amane-init/scripts/resolve.mjs" --instructions
```

标准输出始终为单个 JSON 对象。以下是第二条命令的示例，实际绝对路径随系统和用户目录变化。

```json
{
  "status": "ready",
  "project": "orders",
  "root": "/home/user/.ai-context/orders",
  "instructions": "/home/user/.ai-context/orders/AGENTS.md",
  "instructionsText": "# 个人规则\n使用简体中文。\n"
}
```

| status | 退出码 | 含义 |
| --- | --- | --- |
| ready | 0 | 返回项目名、项目目录和个人指令路径。缺少 AGENTS.md 时路径为 null。 |
| unconfigured | 0 | 工作区所在仓库未配置本地 ai.context。 |
| outside-repository | 0 | 当前目录不在 Git 工作树内。 |
| invalid | 1 | 绑定或路径不安全，详见 reason。 |
| missing | 1 | 绑定合法，但上下文根目录或项目目录缺失，返回 project。 |
| error | 1 | Git 执行失败、权限不足、参数错误或其他运行异常。 |

`invalid` 的 `reason` 分别为多值（`multiple-context-values`）、非法名称（`invalid-project-name`）、链接重定向（`unsafe-path`）或类型不符（`invalid-file-type`）。即使退出码为 1，也可读取标准输出判断原因。

仅在 `ready` 且指定 `--instructions` 时返回 `instructionsText`，内容为完整的 UTF-8 文本，缺少文件时为 `null`。解析器不加载长期知识、任务或归档。Agent 根据当前问题按需查阅。没有解析器或未关联项目时，仍可探索、在对话中规划、直接开发和审查。记忆请求仅提供草稿，不把个人文档写回业务仓库。

## Storage

```text
~/.ai-context/orders/
├── AGENTS.md
├── CONTEXT.md
├── tasks/
│   └── export-orders/
│       ├── PLAN.md
│       └── SPEC.md
└── archive/
```

初始化仅创建 AGENTS.md 和两个空目录 tasks、archive。任务用短横线英文标识区分，并行工作时各用一个任务目录。PLAN.md 的 status 从 planned 变为 in-progress，再到 done。确认后才将整个目录移至 archive。参见 [计划模板](skills/amane-plan/references/plan.md) 和 [需求模板](skills/amane-plan/references/spec.md)。

全局指令调用 `resolve.mjs` 定位项目。外部的 [项目 AGENTS.md](skills/amane-init/assets/project-instructions.md) 告诉 Agent 何时读取知识、如何找到当前任务。即使没有安装其他 Skill，新会话也能据此接手已有任务。同一仓库的工作树共享任务文档，接手时还要核对当前工作树中的代码和未提交改动。

只有显式运行 `init.mjs` 才在当前仓库写入本地 Git 配置，不安装 Hook，不创建工作区文件。首次关联时如果名称已存在，默认停止。明确希望多个仓库共用一份资料时才使用 `--share`。共享后应注明知识和任务涉及的仓库。

以下示例在目标仓库执行，路径以用户级复制安装为例。

```powershell
node "$HOME/.agents/skills/amane-init/scripts/init.mjs" orders
node "$HOME/.agents/skills/amane-init/scripts/resolve.mjs" --instructions
```

在另一仓库有意共享已有上下文时执行 `node "$HOME/.agents/skills/amane-init/scripts/init.mjs" --share orders`。重复初始化保留个人指令。执行 `git config --local --unset ai.context` 可解除当前仓库及共享配置的工作树关联，外部文档保留。

## Tests

在本仓库根目录执行 `node --test`。自动化测试使用隔离的临时用户目录、Git 仓库及工作树，覆盖初始化、解析状态和退出码、路径校验、按需加载及只读行为。系统不允许创建链接时会显示跳过原因。测试不安装 Skill 或修改真实用户配置。

在安装了支持 `codex sandbox -P :workspace` 的 Codex CLI 的 Linux 或 WSL 终端中，可执行 `AMANE_TEST_CODEX_SANDBOX=1 node --test`，额外验证沙箱内的 Git 查询和个人指令加载。请从沙箱外启动测试，测试会自行将解析器放入沙箱。

[跨会话行为测试](tests/behavior.md) 需要另行启动 Agent 会话，验证上下文复用、缺少解析器时的降级及初始化后的刷新，不计入自动化结果。
