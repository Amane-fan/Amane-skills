# SPEC.md

按需选用下列章节，删除空章节。正文默认中文，保留代码标识符原文。

- **Goal** 描述要解决的问题和预期结果。
- **Context** 说明现状、约束和相关证据。
- **Requirements** 列出用户可观察的行为和边界条件。
- **Decisions** 记录已确认的取舍及理由。
- **Out of Scope** 明确本次排除的内容。
- **Acceptance Criteria** 给出可以独立验证的通过条件。执行进度统一维护在 PLAN.md。
- **Open Questions** 仅记录尚未确定的事项，标明会阻塞哪些步骤。

```markdown
## Goal

用户可以导出自己有权查看的订单。

## Decisions

沿用订单列表的权限策略，避免出现两套可见范围。

## Out of Scope

本次不提供定时导出。

## Acceptance Criteria

- 同一用户使用相同筛选条件时，导出结果与列表全部匹配记录一致。
- 无权查看的订单不会出现在文件中。
```
