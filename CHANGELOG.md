# 更新记录 / Changelog

## 2026-12-12 · 学习体验升级（learning upgrade）

改动前的状态保存在 GitHub 分支 `backup/before-learning-upgrade`（提交 `f1e98dd`）。
The state before these changes is kept on the GitHub branch `backup/before-learning-upgrade` (commit `f1e98dd`).

| 提交 commit | 内容 |
|---|---|
| `b4a398c` | 术语卡：页面里带虚线下划线的术语，点一下弹出一句话解释和“细讲在第几课”；在 Claude 里打开时，卡片里有“问 Claude”，选中任意文字也会出现“问 Claude”，回答会结合当前这一步。数据在 `assets/glossary.js`。 |
| `1d69651` | “你在这里”条：每一步标题上方的迷你 Transformer 流程条，高亮这一步讲的部件，并注明是训练时还是推理时。每课的位置数据在 `src/NN-slug.js` 开头的 `const AT=[…]`。 |
| `557454a` | 终章：Transformer 全景图（`map/`）。点任意部件，图放大到它，右边列出它内部的每个环节和对应的课、步；第 13 课和首页都链到这里。 |
| `2410de7` | 分节目录（方案 B）：每一步的内容分成带主题名的小节，点标题或按空格 / → 依次展开，勾“全部展开”一次看完；“你在这里”改成默认收起的一行面包屑，可展开。小节名在每课 `src/NN-slug.js` 的 `const SECS=[…]`。只回退这一项：`git revert 2410de7`。 |

### 怎么回退 / How to roll back

```bash
# 只撤掉某一项（保留其他）：按从新到旧的顺序 revert
git revert 557454a          # 去掉全景图
git revert 1d69651          # 去掉“你在这里”条
git revert b4a398c          # 去掉术语卡和“问 Claude”
# 之后重新生成页面：
for f in $(ls src/*.json | grep -v data.json | sed 's#src/##;s#.json##'); do python3 tools/mk.py $f; done

# 整体回到升级前：
git revert --no-edit f1e98dd..HEAD
```

私有阅读页（claude.ai artifact）也保留了每次发布的历史版本，可以回到任意一次发布。

## 2026-12-11

- 逐块揭示（progressive reveal）：每一步先只显示标题和一句说明，按空格 / → / “继续”一块块展开。
- 按复读时提的意见重写第 02–13 课：先说“是什么”，图表写清主语和坐标轴，全局视角 + 单行拆解，对比画成对比，抽象数字给手算过程，课与课双向链接。
