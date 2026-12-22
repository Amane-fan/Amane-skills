# PLAN.md

用实际内容替换示例。只在 PLAN.md 中维护任务元数据。title 为任务名称，created 为创建当日的本地日期，status 依次使用 planned、in-progress、done。更新时保留原始创建日期。

```markdown
---
title: "支持订单导出"
created: 2026-12-21
status: planned
---

## Goal

用户可以下载当前筛选范围内的订单。

## Approach

复用订单列表的查询逻辑和权限校验，通过现有导出接口生成 CSV。

## Tasks

### 1. 导出可见订单

- [ ] 完成从列表按钮到文件下载的最小流程。
- [ ] 用两个账号验证下载内容符合各自的数据权限。

### 2. 保留筛选条件

Depends on: 1

- [ ] 将日期筛选传入导出查询。
- [ ] 比较导出行数与相同筛选条件下的订单总数。

## Verification

- [ ] 验证空列表、权限不足和跨日期边界的情况。
- [ ] 运行订单模块测试并记录结果。
```

Goal 描述预期结果，已有 SPEC.md 时可引用。Approach 说明技术路径和关键模块。Tasks 按可独立验证的行为拆分，简单任务可省略分组和 Depends on。Verification 说明整体验收方式和实际结果。存在阻塞时用 Notes 记录原因和未完成项。

仅在材料较长且需要复用时，将调研依据放入 RESEARCH.md，复杂技术方案放入 DESIGN.md，故障证据放入 INVESTIGATION.md，明确要求保留的审查结果放入 REVIEW.md。在计划中链接相关文件，避免重复抄写。
