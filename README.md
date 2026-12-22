# Amane Skills

在多人协作仓库里使用个人 AI 工作流。六个 Skill 共用 Git 本地项目标识，把需求、计划和长期知识放在用户目录。同一仓库的多个 worktree 可以直接接续任务。

## Installation

使用 Git 和 Node.js 20 或更高版本。仅初始化脚本使用 Node.js，无需安装 npm 依赖。按需将 `skills/` 下的完整子目录复制到 `~/.agents/skills/`。从本仓库根目录首次安装时，可在 PowerShell 执行以下命令。已有同名目录会跳过。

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

仅在 Git 仓库中开始开发任务时执行 `git config --local --get-all ai.context`。
同一会话按仓库复用查询结果。未配置时正常工作，不自动初始化。
仅接受一个合法目录名，拒绝路径跳转和链接重定向。
读取并遵循 `~/.ai-context/<项目名>/AGENTS.md`（如有），团队规范优先。
```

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

全局指令负责定位项目。外部的 [项目 AGENTS.md](skills/amane-init/assets/project-instructions.md) 告诉 Agent 何时读取知识、如何找到当前任务。即使没有安装其他 Skill，新会话也能据此接手已有任务。同一仓库的工作树共享任务文档，接手时还要核对当前工作树中的代码和未提交改动。

**升级已有项目**时，更新整个 Skill 目录（包括 amane-init 的 assets），并替换各 Agent 中旧的全局片段。重复初始化会保留原有的个人 AGENTS.md，可将模板中的 Project Knowledge 和 Tasks 两节合并进去。

脚本只在当前仓库写入本地 Git 配置，不安装 Hook，不创建工作区文件。首次关联时如果名称已存在，默认停止。明确希望多个仓库共用一份资料时才使用 `--share`。共享后应注明知识和任务涉及的仓库。

以下示例在目标仓库执行，路径以用户级复制安装为例。

```powershell
node "$HOME/.agents/skills/amane-init/scripts/init.mjs" orders
git config --local --get-all ai.context
```

在另一仓库有意共享已有上下文时执行 `node "$HOME/.agents/skills/amane-init/scripts/init.mjs" --share orders`。重复初始化保留个人指令。执行 `git config --local --unset ai.context` 可解除当前仓库及共享配置的工作树关联，外部文档保留。

## Tests

在本仓库根目录执行 `node --test tests/init.test.mjs`。测试使用隔离的临时用户目录、Git 仓库和工作树，验证任务文档的可见性及工作区隔离，不安装 Skill 或修改真实用户配置。要验证 Agent 实际如何接手任务，另见[跨会话行为测试](tests/behavior.md)。
