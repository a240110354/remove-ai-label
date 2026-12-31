# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
_(none yet)_

## Open issues
- 2026-12-31 · 2026-12-31 re-verification: event delivery (POST /api/_site/events) and the stuck launch check remain blocked on the same missing dependency — no remove-ai-label D1 database exists (d1 list: 11 DBs, all other sites; chec — why: Three runs in a row (2026-12-26, 2026-12-31 first, 2026-12-31 second) confirmed the same account-level limit; only the owner freeing ≥2 D1 slots and connecting the Google client unblocks B1/B2 and event storage. [seen 2×] (from run_057e86a6-b43)
- 2026-12-29 · QA keeps finding: build-gate:/:tool-smoke:FAIL — 1 problem(s) across 3 tool page(s) — why: it blocked 6 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 6×] (from run_787045a9-48e-infra-qa)
- 2026-12-27 · QA keeps finding: route-3:jtbd-e2e-failed:text-transform:contact-message:capability_action_failed: observed error state — why: it blocked 4 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 4×] (from run_f264d669-0a1-infra-qa)
- 2026-12-27 · QA keeps finding: site-outcome:contact-not-stored:preview_binds_no_db: All four reads of the preview Worker found no DB binding after the contact check on /contact/ (18s). — why: it blocked 2 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 2×] (from run_f264d669-0a1-infra-qa)
- 2026-12-26 · 上线检查卡死的根因：联系表单与分析事件存储需要两个 Cloudflare D1 数据库，但账号已达 D1 数据库数量上限，建库两次被拒，wrangler.toml 绑定缺失；代码（backend/inbox.mjs + migrations）已就绪，只差 owner 腾出两个 D1 名额或提升上限。不要再从代码方向重复修复。 — why: QA 连续多轮在 contact-message 与 tool-smoke 上失败，均为同一账号限制所致，代码修复无效。 (from dijiang:turn_ec07e6a18caa45f9bda0)
- 2026-12-26 · Analytics event delivery (POST /api/_site/events → shipsite_events) is blocked by the same D1 account limit as contact storage: code and migrations (backend/inbox.mjs, migrations/0002-0003) are ready and the writer corre — why: 2026-12-26 repair round verified: d1 list shows 11 databases all belonging to other sites, both create attempts refused at the account limit; no remove-ai-label D1 exists to bind, so events cannot persist in preview or production until the owner frees D1 slots (from run_3d2d0321-791)
- 2026-12-26 · B1 contact-message and B2 tool-smoke stay blocked until the owner frees two D1 slots or raises the account limit; code is ready (backend/inbox.mjs + migrations/0001-0005), only the wrangler.toml [[d1_databases]] binding  — why: 2026-12-26 re-verified: `npx wrangler d1 create remove-ai-label-preview` and `-prod` both answer "You have reached the maximum number of D1 databases for your account"; check_site_setup(databaseMap) says database_map_unverified; a deploy needs a real database_ (from run_45f361a8-4cd)
- 2026-12-25 · Maker chose stop: 请 Cloudflare 账号管理员提高 D1 数据库数量上限，或安全腾出两个数据库名额，供预览站和正式站分别使用。无需提供密钥。 — why: Both engineering attempts reported Cloudflare's account database limit for both creates, with no matching existing database or binding. The first preview requires contact storage in a separate D1 per environment (owner-accounts.md lines 33, (from run_8d904748-4e2)
- 2026-12-25 · 本站草稿的问答与文案必须逐字取自冻结 copy，不能凭记忆补写；站长浏览器额度用尽时 render_draft 整日不可用，用 self_check_draft 兜底 — why: 2026-12-25 设计阶段：首页草稿 FAQ 有两问为杜撰、一问漏句，后经 read_plan 核对修正；render_draft 因 daily_allowance_spent 两次失败 (from run_c12c6597-0c7-design)

## Lessons
_(none yet)_
