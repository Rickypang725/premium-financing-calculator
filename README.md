# Premium Financing Calculator

Clean-room rebuild of a premium-financing (保費融資) sales-advisory calculator, built as a cloud-engineering portfolio project. Domain: single-premium participating whole-life policies financed by bank loans, as sold to HK insurance advisors.

**Contract-first rebuild.** The initial state of this repository is the behavioural contract only: golden vectors reverse-verified against the reference tool's live UI (2026-11-09) plus the functional spec — implementation follows in milestone branches. See `docs/03-roadmap.md`.

## Why contract-first

An earlier rebuild implemented first and verified later, which left no objective anchor for correctness. This rebuild keeps the independently verified contract and regenerates everything else on top of it, so every number the engine produces is traceable to a third-party product's observed behaviour.

## Layout

- `tests/` — golden-vector contract (the executable spec; do not weaken)
- `docs/` — architecture, functional spec, roadmap with acceptance criteria per milestone

## Milestones

| # | Scope |
|---|---|
| M0 | ✅ Calculation engine (`src/pfpro/engine.py`) — stdlib only, pure functions |
| M1 | ✅ REST API (FastAPI) over the engine |
| M2a| ✅ Docker（multi-stage、非 root）|
| M2b| ✅ Terraform → AWS ECS Fargate（ADR-8，運行於 cloud-lab VPC；2026-12-10 驗收）|
| M3| ✅ GitHub Actions CI/CD（OIDC → ECR → ECS；三劇本 warm/no-op/cold 全實戰，tag `m3-complete`）|
| M4 | ✅ React frontend（API-only，agent 喺 contract 下建造；golden-vector 驗證顯示）|

Milestone details and acceptance criteria: `docs/03-roadmap.md`.

## Deployment (AWS ECS Fargate)

The app runs on AWS Fargate (ap-east-1) behind an Application Load Balancer.

- **Platform layer** (VPC / subnets / security groups / ALB / ECS cluster / ECR) is managed by a the companion 'cloud-lab' repo with Terraform. This repo's `infra/aws/` creates only the application layer: target group, listener rule, task definition, and ECS service.
- Platform resources are looked up via Terraform data sources (by name/tag) — the two repos share zero state coupling.
- Images use a pinned tag (e.g. `m2b`), never `latest`: a new version = new tag = new task definition revision.
- Tasks run in a private subnet with no public IP; egress is limited to VPC interface endpoints (ECR, logs) and the S3 gateway endpoint.
- No task role: the app makes no AWS API calls — least privilege by omission.

### Acceptance (when the platform is up)

```bash
terraform -chdir=infra/aws output -raw app_url                      # entry URL
curl "$(terraform -chdir=infra/aws output -raw app_url)/healthz"    # expect {"status":"ok"}
```

### CI/CD (M3)

- **ci.yml** (on: PR)：pytest → `docker build --platform linux/amd64` → non-root gate →
  Trivy (HIGH/CRITICAL, fixable only) ∥ tfsec + fmt/validate。
- **cd.yml** (on: `workflow_dispatch`, GitHub `environment: dev`)：GitHub OIDC → AWS
  （aud + immutable repo-scoped sub）→ ECR build/push → **plan gate（只批 0/2/4 三劇本）** →
  saved-plan apply → `services-stable` → TD-ARN match → TG health from AWS。
- Images 用 immutable `sha-<12>` tag（由 main HEAD 生成）；`workflow_dispatch` 嘅
  `image_tag` input 可顯式 rollback 去任何仲喺 ECR 嘅舊 tag（已實戰驗證）。
- Destroy-to-zero 後 cold start 已驗證：platform 冇咗，一條 workflow 由零拉起 4 個
  app resources（gate 批 4-create）。
- Runner 唔 curl 公網 ALB（admin /32）；本機驗收：`curl $APP_URL/healthz` expect 200。
- Identity 生命週期喺 companion `cloud-lab` repo（OIDC provider + deploy role）。