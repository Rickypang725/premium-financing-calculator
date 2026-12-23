# Decision Journal

重練期間的決策紀錄。用法：每當發現自己停在一個抉擇超過約 20 分鐘，就記一筆（5 分鐘內寫完）。ADR 記「大事」，這裡記「每件小事的選擇」。

每筆五個欄位：

```
## YYYY-MM-DD — M<milestone> <抉擇主題>
- 抉擇：<在選什麼>
- 選了：<你的決定>
- 為什麼：<理由，含你當時的假設>
- 代價/省下：< trade-off，數字化更好（時間、範圍、風險）>
- 面試可用度：★★★（可講什麼；★ = 不用背，記了即可）
```

「面試可用度」欄位是刻意設計的：寫的當下就要判斷「這筆值不值得講」，值得講的就是真知識點。

---

## 2026-11-12 — 啟動 重建決策（對應 ADR-7）
- 抉擇：第一版重建缺乏客觀驗證錨點，下一步怎麼走
- 選了：砍掉實作、保留 golden-vector 合約，contract-first 重練
- 為什麼：測試與實作由同一流程產生，「數對」無法向第三方證明；合約錨定 2026-11-09 對原版工具 live UI 的逆向驗證
- 代價/省下：已投入工時沉沒；換取 commit 歷史呈現 TDD 順序 + 每個數值可追溯
- 面試可用度：★★★（sunk cost 判斷、ADR 文化、可驗證性設計）

## 2026-11-12 — 進度控制 熔斷機制沿用
- 抉擇：重練是否重置時間預算
- 選了：不重置——總時數上限 10h、2026-11-23 截止，沿用舊預算而非重新計算
- 為什麼：deadline 由求職節奏決定（offer 死線約 11/25–30），不是由工作量決定；重設預算等於合理化拖延
- 代價/省下：M4 前端做不完就砍；保住投遞優先級
- 面試可用度：★★☆（scope vs deadline 的 trade-off 思維）

<!-- 以下由 Ricky 在重練過程中填寫。每個 milestone 完成時，加一節回顧三問：
1. 當初的假設哪個錯了？
2. 如果重來一次會跳過什麼？
3. 這一步的證據在哪？（commit 連結 / CI 截圖）
-->
## 2026-11-12 — M0 IRR 求解器選擇
- 抉擇：Newton-Raphson（規格建議）vs 掃描+二分法
- 選了：掃描+二分法——Newton 在 year-5 case 第一步 r=0→2.77 發散溢出
- 為什麼：前期虧損型現金流的 NPV 曲線（圖形上）在初值附近過陡（太過敏銳）；規格 §2 允許任何正確求解器
- 代價/省下：求解器不優雅，但收斂有保證，而且專案的表現有保證，能夠很好的提供搜索區間，免除了最大壞處；日後可加分段 Newton 提速

## 2026-11-14 — M0 累計利息語義
- 抉擇：累計利息按表格列累加 vs 按日曆年累加
- 選了：日曆年——表格缺列年份利息照樣產生（year-20 差 8 年年息被 golden test 抓住）

## 2026-11-15 — M1 httpx → httpx2 遷移
- 抉擇：跟唔跟 Starlette 嘅 deprecation warning 轉 httpx2
- 選了：轉——httpx stable line 停滯 21 個月，冇安全修補路徑；httpx2 由 Pydantic Services＋原作者維護，FastAPI/OpenAI SDK 已遷移
- 為什麼：供應鏈維護性係預防式資安，唔等到 CVE 先郁
- 代價/省下：改一行依賴；pytest 加 deprecation-as-error 防回退
- 注意：★★★（supply-chain hygiene、deprecation 監控策略）

## 2026-11-15 — 流程漏洞：.gitignore 冇喺重建時轉移
- 抉擇：無——係事後發現
- 發生：sandbox 建立嘅 .gitignore 冇跟住 repo 轉移去本機，本地版本只有 .DS_Store
- 後果：egg-info 同 __pycache__ 被追蹤，git status 混濁
- 對策：重建 repo 時檢查清單加一項「逐個檔案核對 sandbox 與本機一致」

## 2026-11-19 — M2 部署平台 pivot（對應 ADR-8）
- 抉擇：M2 部署平台維持 GCP Cloud Run 還是轉向 AWS ECS Fargate
- 選了：AWS ECS Fargate（ap-east-1），Cloud Run 降級為 M5 多雲對比候選
- 為什麼：策略由「崗位針對性（GCP-first）」改為「香港雲端市場整體需求」——香港金融業 AWS 為主力、多雲是常態要求；且 GCP 帳號未開通，Cloud Run 路線驗收只能停在 plan，產生不了可 curl 的證據；cloud-lab 地基現成
- 代價/省下：ADR-3 前提作廢、M2/M3 改寫（約 1h 文件工）；換取端到端可驗證證據＋雙 repo 協同敘事
- 面試可用度：★★★（pivot 的決策框架：證據鏈完整性 &gt; 單一平台熟練度；sunk cost 與前提失效的辨識）

## 2026-11-19 — 雙 repo 邊界劃分
- 抉擇：Repo 2 如何引用 cloud-lab 的網路資源（remote state vs data source）
- 選了：Terraform data source 依 tag 查詢
- 為什麼：鬆耦合——Repo 1 內部 refactor 不影響 Repo 2；remote state 需互相開放 state 權限且輸出改名即打斷 plan
- 代價/省下：data source 無法強制「資源必定存在」，靠驗收條件與文件約定補
- 面試可用度：★★★（耦合度權衡、跨團隊 infra 協作模式）

## 2026-11-19 — 熔斷機制重新定義（已拍板）
- 抉擇：ADR-7 的 11-23 deadline 與 10h 上限在 pivot 後如何處理
- 選了：建議 11-23 重新定義為「M2a 完成＋求職投遞就緒」，M2b 起列第二期另設預算
- 為什麼：deadline 由求職節奏決定，不是工作量；M2b 卡在 Repo 1 M1 前置，硬守原 deadline 只會兩邊都半成品
- 面試可用度：★★☆（scope vs deadline、檢查點設計）

## 2026-11-19 — M2a 完成回顧（containerize）
1. 當初的假設哪個錯了？（自己填——例如對 Docker layer caching 或映像檔大小的預期）
2. 重來一次會跳過什麼？（自己填）
3. 證據在哪：merge commit da6e889；驗收輸出（docker build OK / /healthz 200 / id -u ≠ 0 / year-7 projection 對 golden vectors bit-for-bit）；tag m2a-complete

## 2026-11-19 — 流程教訓：雙軌提交＋branch 切點偏差（reflog 還原）
- 抉擇：無——事後用 git reflog 還原操作序列時發現
- 發生：(1) docs branch 從未合併的 feature commit（4749069）切出，而非 main；(2) 同一份 stage-0 編輯直接 commit 到 main（103b49a）、又複製到 branch（d17f2e4）
- 後果：merge 時 01-architecture.md 衝突；main 側編輯 A 變「插入」、殘留語義矛盾的舊狀態行；解法用 git checkout --theirs 取 branch 側
- 對策：branch 一律 `git switch -c &lt;name&gt; main` 切點寫死＋切完 `git log main..HEAD --oneline` 自檢為空；所有變更（含純文件）一律走 branch，main 只接受 merge
- 面試可用度：★★★（root cause 分析、reflog 還原、branch=commit 上的標籤這個資料模型）

## 2026-11-19 — commit message typo（EC2→ECS Fargate）的處置
- 抉擇：兩筆 commit message 誤寫 EC2 Fargate，改寫歷史還是留痕？
- 判斷標準：是否已推送。已推送的 da6e889 不動（force-push 的解釋成本高於 typo，且與「未修飾證據鏈」的定位矛盾）；未推送的 d17f2e4 用 rebase --rebase-merges + reword 修正
- 插曲：自動化 one-liner 因 macOS BSD sed `-i` 須接備份副檔名而失敗（GNU sed 可裸用）；第一輪 reword 未生效；第二輪互動式成功，且學到 HEAD~1=第一 parent、HEAD^2=第二 parent（merge commit 導航）
- 面試可用度：★★★（已發布/未發布歷史的處置框架、GNU/BSD userland 差異、~ 與 ^ 語義）

# M2b milestone journal（2026-12-08 → 2026-12-10）— AWS ECS Fargate 部署

> 本批次整合 M2b.1–M2b.6 全部決策與實戰事件。原始批次（2026-12-08 五條）以本整合版為準。

## Part 1 — 正式條目

### M2b-J1 — 跨 repo 契約：data source 查 name/tag，而非 terraform_remote_state ★

- **choice**：Repo 2 嘅 `infra/aws/data.tf` 用 9 個 data source，全部按 name/tag 查詢平台資源（VPC／private subnet／fargate SG／cluster／execution role／log group／ALB／listener／ECR repo）
- **options**：(a) `terraform_remote_state` 指向 cloud-lab state bucket；(b) tfvars 硬編碼 ARN/ID；(c) data source by 穩定 name/tag
- **rationale**：remote_state 令兩 repo 建立 terraform 層級耦合——cloud-lab 嘅 state 結構一改，Repo 2 即 breaking；硬編碼 ID 全毀重建即失效；name/tag 係人類可讀嘅穩定錨點。data source 單向查詢令 Repo 2 對平台「只知名字、不擁有」，契約方向單一、可獨立重建
- **cost**：plan 階段多 9 次 data read（秒級）

### M2b-J2 — 無 task role：應用零 AWS 權限 ★

- **choice**：task definition 只設 `execution_role_arn`，刻意省略 `task_role_arn`
- **options**：(a) 兩個 role 都跟 quickstart 慣例開；(b) 只畀 execution role
- **rationale**：execution role 係 Fargate agent 拉映像／寫日誌用；task role 先會變成容器內憑證。應用只做計算，唔叫 S3/DynamoDB/SSM——預支 task role 等於預支權限。呢個「省略」本身就係 least privilege 證據。日後應用真要 call AWS API，先加 role＋PassRole＋confused-deputy condition
- **cost**：零

### M2b-J3 — SG 不對稱轉 standalone：打破 inline 雙向引用 cycle ★

- **choice**：fargate SG 全部規則轉 standalone `aws_security_group_rule`（3 條：ingress 8080←ALB SG、egress 443→endpoints SG、egress 443→S3 prefix list）；ALB SG 維持全 inline，只收窄 egress 80–65535→8080
- **options**：(a) 雙方 inline——ALB egress 引用 fargate SG id、fargate ingress 引用 ALB SG id，plan 階段互為 known after apply → Terraform cycle；(b) 雙方 standalone——要重做 ALB SG 全部規則冇收益；(c) 不對稱：一方 inline 一方 standalone
- **rationale**：rule resource 有獨立 id、單向引用，cycle 喺引用方向較少嗰邊打破；「一個 SG 一種管理風格」防止 inline/rule 混用造成 refresh flap。遷移用 Phase A（清 inline 留 egress=[]）→ Phase B（清屬性加 standalone）兩段式，避 InvalidPermission.Duplicate
- **cost**：M2.8 一個 task（cloud-lab PR #1，merge commit ea58066）

### M2b-J4 — 固定 image tag `m2b`，唔靠 `latest`

- **choice**：task def image = `<ecr_url>:m2b`，經 `var.image_tag` 組裝
- **options**：(a) latest；(b) 固定有意圖嘅 tag
- **rationale**：latest 令「部署緊邊個版本」失去證據——覆寫 latest 係偷渡式部署，冇 revision 線索。固定 tag：新版本 = 新 tag = 新 task def revision，回滾即指返舊 revision
- **cost**：每次新版 build/tag/push 多十秒

### M2b-J5 — `ecr:BatchGetImage`：client 工具 API → IAM action 映射 ★★（12-08 實戰）

- **choice**：`M2bEcrPushScoped` 只補一個 action `ecr:BatchGetImage`，唔預防性加 `GetDownloadUrlForLayer`
- **options**：(a) Console 加權唔回寫——違「唔喺 Console 加了不回寫」紀律，否決；(b) 補 BatchGetImage；(c) 補兩個「以防萬一」
- **rationale**：症狀「layer 全部 Pushed＋manifest HEAD 403」係精準指紋：docker client 喺 PUT manifest 之前會 HEAD 檢查存在性，AWS 將呢個 HEAD 映射到 **read action** `ecr:BatchGetImage`——佢唔存在任何「push 需要咩權限」嘅心智模型裡。layer 全綠證明 role 本身正確，係 action 級缺失。拒絕 (c)：GetDownloadUrlForLayer 係 pull 側，deployer push 路徑用唔到——每個 action 要講得出用途
- **cost**：JSON 一行 → Console sync → `aws sso logout && login` → 重推（layer dedup，秒級）
- **後續**：failure class 已編碼入 M2b 任務書 SSOT＋`iac-security-self-review` §9 新 bullet

### M2b-J6 — outputs literal string 事件：validate 攔唔到嘅語義錯（12-10 實戰）★

- **事件**：`app_url` output 被當 literal string——plan 嘅 Changes to Outputs 顯示原字串 `http://${data.aws_lb.platform.dns_name}`，terraform 冇做插值；`validate` 完全通過
- **choice**：`cat -A` 診斷每個 byte，重寫純 ASCII，唔靠估
- **rationale**：三個成因候選：`$${`（HCL 轉義成字面 `${`）、全形 `＄`（IME 污染）、字面 `<>` 字符截斷 `${` 序列——三者都係「語法合法、語義錯誤」。validate 只查語法；語義要靠 plan 嘅 Outputs 段做一等審查
- **cost**：兩分鐘。教訓：「Changes to Outputs」係一等審查面，唔可以只睇 resource 段

### M2b-J7 — digest 兩層結構：OCI index vs platform manifest（12-08 實戰）★

- **事件**：第一次 push 403 報錯入面嘅 digest `b05b4cbc...` ≠ ECR tag digest `b1d9b279...`，看似「內容被改過」
- **choice**：`docker buildx imagetools inspect` 分層對照，唔憑推測
- **rationale**：`b05b4cbc` 係 amd64 platform manifest——同報錯入面嗰個一模一樣，證明內容從未變過；`b1d9b279` 係 OCI image index（= platform manifest＋buildkit attestation manifest），tag 指住 index。本地 `docker images` image ID = index digest = ECR 完全一致，三重對照 byte-identical。教訓：「報錯入面嘅 digest 可能已經係答案」——缺嘅係 index/manifest 兩層結構嘅解讀框架
- **附帶**：`unknown/unknown` attestation manifest 係 buildkit 預設 provenance，無害，pull 時跳過

### M2b-J8 — `deregistration_delay = 30`：trade-off 唔係避坑（12-10）

- **choice**：TG deregistration_delay 由預設 300 調到 30；敘事上拒絕「預設坑位」框架
- **options**：預設 300／30／10
- **rationale**：300s 係 AWS deliberate 嘅 production-safe default（保 in-flight requests），唔係 bug——但對 nightly destroy-to-build loop 係真成本（每次循環死等 5 分鐘）。30s ≫ 本 API 任何 request 嘅 p99（毫秒級）→ graceful drain 語義完整保留；10s 額外收益微小，而且「點解係 10」面試冇好答案
- **面試敘事**：「prod 會按真實 p99＋client retry 行為重新評估，配合 task `stopTimeout`、ECS deployment 配置成條 graceful shutdown 鏈一齊調」
- **cost**：plan 1 change

### M2b-J9 — PR 留證據策略＋收官儀式修訂（12-08 → 12-10）★

- **choice**：每 milestone 用 PR 合併（push 分支 → 開 PR → merge → tag → 刪分支）；M2b 任務書收官儀式由 `merge --no-ff` 直合修訂為 PR 流程
- **起因**：「點解每個 M-Task 完成都刪分支，面試官點直觀睇到每個 branch 嘅完成模樣」嘅質疑
- **rationale**：PR 頁面永久保存 branch 嘅完整 diff／commits／對話記錄，merge 後刪分支零損失；main 歷史保持線性清晰。cloud-lab PR #1（merge commit `ea58066`）係先例。**流程文件要跟住決策走**——呢條修訂本身都係 journal 材料
- **cost**：開 PR 一分鐘

# M3 milestone journal（2026-12-15）— GitHub Actions OIDC CI/CD

> 本批次十四條：PR#3→#6 IAM saga、interceptions #5/#6、Kimi Code 手操、
> 報告紀律、三劇本全實戰證據鏈。

## Part 1 — 正式條目

### M3-J1 - PR#3→#4：自己改 IAM 被對抗式審查攔截

- **Choice**：將混合 statement 拆開——`ecs:DeregisterTaskDefinition` 獨立成 `Resource:"*"` 一條，`ecs:TagResource/UntagResource` 另一條用 ARN prefix。
- **Options**：① 保留自己嘅 `Resource:"*"` 混合 statement（方便但 Tag/Untag 被 collateral 放寬）② 全部收返窄（Deregister 會 AccessDenied——AWS 官方唔支援 resource-level）③ 按危險程度分類拆開（揀咗佢）。
- **Rationale**：`DeregisterTaskDefinition` 唔支援 ARN 係 AWS containers-roadmap#929 嘅已知限制，錯誤簽名「on resource: *」證實；但 Tag/Untag **支援** ARN。放寫動作要按危險等級逐個評估，唔可以因為一個動作要 `*` 就拖埋隔離。
- **Cost**：一個 merged 過寬 PR＋外部審查攔截＋PR #4 修復 commit；事後要喺 permission set＋M3.2 HCL 兩處同步同款 split。
- **★**：「AWS 官方限制可以迫使 Resource:*，但每個 * 都要講得出理由」——least privilege 唔係口號，係逐個 action 嘅分類工作。

### M3-J2 - Tripwire 修正：4 → 14

- **Choice**：state 計數 tripwire 由「`wc -l` 預期 4」改為「預期 14」，count 用 `grep -cv '^data\.'` 另設 managed 計數。
- **Options**：① 硬編 14（data source 加減就 cry wolf）② 只數 managed（`grep -cv '^data\.'`，揀咗佢）③ 取消 tripwire（最差——plan 異常會靜默通過）。
- **Rationale**：`terraform state list` 連 data sources 一齊列；M3.3 遷 backend 後 data source 入咗 state，舊 tripwire 即刻失效。tripwire 嘅 expected value 要對應查詢語義，唔係對應某次輸出。
- **Cost**：一次誤報＋一次文件更新。
- **★**：「Tripwire 寫錯預期值＝靜默失效嘅檢查」——寫 gate 嗰陣要問：呢個數跟咩語義行？

### M3-J3 - M3.2 HCL amendment：12 Sids

- **Choice**：GitHub deploy role 嘅 inline policy 用 12 個 Sid（唔係初版 11），將 permission set 嘅 Deregister split 同款帶入。
- **Options**：① 照抄 11 Sid 版本（Tag/Untag 會被 Deregister 拖去 `*`）② 分兩條 statement（揀咗佢）。
- **Rationale**：同一個錯唔准喺第二個 repo 再犯——「flagged ≠ landed」嘅延伸：喺 A 處學到嘅分類規則，喺 B 處要主動同步，唔等佢爆。
- **Cost**：gate 審查時多咗一輪 grep 對照。
- **★**：「一個 bug class 嘅修復要 grep 晒所有 sibling 位置」——知識嘅價值喺複用，唔係喺事後補救。

### M3-J4 - Commit type 紀律

- **Choice**：之後全部 Conventional Commits（`feat/fix/docs/style/iam:`），type 同內容必須一致。
- **Options**：① 隨意 message（閱讀者要開 diff 先知改咗乜）② 嚴格 type（揀咗佢）。
- **Rationale**：面試官真係會逐行睇 `git log`——「docs:」入面藏 functional change 會顯得紀律散亂；milestone 之間嘅小步 commit 係「工作方法」嘅可視證據。
- **Cost**：每次 commit 諗多五秒。
- **★**：「Commit history 係 portfolio 嘅一頁——message 寫畀六個月後嘅陌生人睇。」

### M3-J5 - 技術債顯式登記：tfsec→trivy config、ruff

- **Choice**：暫時保留 tfsec（pinned v1.28.14，已 EOL）＋唔加 ruff，登記為 post-M3 技術債。
- **Options**：① M3 中途遷移（scope creep，阻斷主線）② 顯式登記遲啲做（揀咗佢）。
- **Rationale**：外部 feedback 建議 tfsec→`trivy config`（tfsec 官方都咁指引）同 ruff——判斷有效，但時機唔啱；「正確嘅建議都可以係錯誤嘅時機」。登記落 journal 就唔會靠腦記。
- **Cost**：遲啲要一個獨立 PR 做遷移。
- **★**：「技術債要白紙黑字登記，唔係腦記——腦記嘅債等於冇記。」

### M3-J6 - Non-root gate 雙 workflow

- **Choice**：ci.yml 同 cd.yml 各加「Verify container runs as non-root」step；CD 版帶 `if: steps.meta.outputs.image_exists == 'false'`＋inspect ECR tag image；刪除引用 `pfpro:ci` 嘅舊版。
- **Options**：① 淨係 ci 加（cd 漏咗——rollback 路徑冇保障）② 雙 workflow 同步加，CD 版跟正確 image ref（揀咗佢）。
- **Rationale**：ci 用本地 tag `pfpro:ci`；cd 用 `${ecr_url}:${image_tag}`。舊版喺 cd 引用 ci tag，rollback（image_exists=true）嗰陣 build step 被 skip，個 inspect 會引用唔存在嘅本地 image——**喺錯誤路徑先爆炸嘅 bug**。
- **Cost**：一次 grep 審查捉出重複＋錯 ref（count=1  gate）。
- **★**：「每條 if: 都要問：skip 嗰條路徑行唔行得通？」

### M3-J7 - Dockerfile runtime-stage apt upgrade（9 HIGH→0）

- **Choice**：`apt-get update && apt-get upgrade -y` 放喺 **runtime stage**（出街嗰層），唔係 builder。
- **Options**：① `--pull` 都得（base image 未 rebuild，9 個 HIGH 照舊）② 放 builder stage（掃唔到——Trivy 只掃 runtime 層）③ 放 runtime stage（揀咗佢）。
- **Rationale**：multi-stage build 嘅安全邊界＝「邊層出街掃邊層」；base image 嘅 OS 補丁要喺自己嘅 Dockerfile 落地。
- **Cost**：image 大少少＋build 耐幾十秒。
- **★**：「Multi-stage 嘅安全修復要落喺出街嗰層——掃唔到嘅層等於冇修。」

### M3-J8 - 第三方工具落地必 validate

- **Choice**：任何 code 經 clipboard／第三方工具／轉換器落地後，必須行驗證（YAML parse＋grep gate）先當佢存在。
- **Options**：① 信個過程（三輪 YAML 損毀嘅教訓：`-name:`、`run:|`、ScannerError line 7/83）② 信驗證唔信過程（揀咗佢）。
- **Rationale**：paste 通道本身會食 indentation——內容喺傳送中途變質，源頭正確唔保證落盤正確。
- **Cost**：每次多兩條驗證命令。
- **★**：「唔信通道，信驗證」——之後延伸到 Kimi Code 手操（改變媒介）同 agent 報告（親自 gate）。

### M3-J9 - Kimi Code KICKOFF 三鐵律

- **Choice**：YAML 修復交俾本機 Kimi Code 直讀寫磁碟；KICKOFF 寫明範圍鎖死（淨係兩個檔）、唔准順手改善、停止條件（搵唔到權威來源就停）、agent 報告≠證據。
- **Options**：① 再喺壞通道上重試第四次（workaround 循環）② 自己手打（慢、無複用價值）③ 本機 agent＋驗收契約（揀咗佢）。
- **Rationale**：故障源係通道唔係內容——改變媒介先係根因修復；而 agent 最大風險唔係寫錯係 scope creep。amendment 用語意描述＋客觀 grep 斷言做契約，clipboard 再衰都唔影響契約。
- **Cost**：一次 KICKOFF 起草；agent 第一輪報告與磁碟現實不符（ScannerError），要返工 closure。
- **★**：「修復通道故障，最優解係消除通道；審查 AI 產出，問嘅唔係『驗咗未』係『驗證對象同交付對象係咪同一份』。」

### M3-J10 - GitHub environment wiring 次序

- **Choice**：建 environment 後，先 `PUT` 開通 `deployment_branch_policy.custom_branch_policies=true`，先 `POST` 掛 branch policy（main）；之後全部用 CLI＋jq 讀回驗證。
- **Options**：① Web UI 撳（冇審計軌跡）② 直接 POST policy（404——容器未開通）③ 先開容器再掛＋讀回（揀咗佢）。
- **Rationale**：404 嘅語義係「功能容器未開通」唔係「URL 錯」——同 terraform `Reference to undeclared output` 同類：attached 之前要先 create 容器。CLI 每步配 jq 斷言＝可 paste 證據；UI 用嚟學習同讀 evidence summary。
- **Cost**：一次 404＋一輪 API 文件查證。
- **★**：「每層 wiring 都要讀回驗證；POST 冇报错同資源存在係兩回事。」

### M3-J11 - Interception #5：DescribeVpcAttribute

- **Choice**：M3Read 加 `ec2:DescribeVpcAttribute`（PR #6，一行）。
- **Options**：① 加 `ec2:Describe*` 全家（過度——read-wide 都唔係無限）② 按 data.tf 十個 data source 逐個映射，缺乜補乜（揀咗佢）。
- **Rationale**：`aws_vpc` data source 喺 plan refresh 會讀 `enableDnsHostnames`→觸發 `DescribeVpcAttribute`（`Get*Attribute` 家族，唔喺 `Describe*` 入面）；SSO deployer read-wide 所以舊路徑從未撞過，收窄咗嘅 GitHub role 一撞就現形。枚舉邊界要連 app repo `data.tf`——data source 都有讀路徑。
- **Cost**：一次 CD run 失敗＋十個 data source 枚舉審計（得返呢一個缺）。
- **★**：「紙上 plan-analysis 係假設，CD run 先係實驗——收窄式 role 漏一個 action 係枚舉邊界問題，唔係設計錯誤。」

### M3-J12 - Interception #6：plan gate 數錯對象

- **Choice**：plan gate 嘅 jq 喺計數前加 `map(select(.change.actions != ["no-op"]))`，CHANGES 輸出同步過濾。
- **Options**：① 維持原樣（warm 永遠唔過）② 放寬 gate 到「見 4 就批」（cold 以外嘅組合都放行，把關失效）③ 過濾 no-op（揀咗佢）。
- **Rationale**：`terraform show -json` 嘅 resource_changes 係全量名單（連 no-op 都入冊），gate 設計假設淨係 changed——預期值對錯咗模型。修復保留「邊四個 resources＋咩 actions」嘅形狀斷言，唔可以淨係改個數。驗證用 extract-from-file golden test：由 cd.yml 抽出 jq，用本機真 plan 做 warm/no-op 雙測。
- **Cost**：兩次失敗 run＋本機重現＋golden test；PR #5 修復。
- **★**：「Expected value 要對服務嘅儲存模型，唔係你腦中嘅 API 模型」——CI 綠唔等於 CD 綠，呢類 bug 一定要真跑先現形。

### M3-J13 - 報告紀律：三次先斬後奏

- **Choice**：之後每個改狀態嘅命令（dispatch、apply、merge）執行後**立即連輸出報告**，唔等追問。
- **Options**：① 做完先講（三次實錄：隱藏 merge＋dispatch 導致 :5 懸案；49531183205 冇報告導致 :6 冇人認領；cloud-lab apply 自肥）② 即時報告（揀咗佢）。
- **Rationale**：如果唔係「count 0 對唔上 :5」嘅證據矛盾，冇人會發現第四個 run——portfolio 證據鏈會帶住黑洞。導師 gate 唔到嘅嘢唔算存在。
- **Cost**：每個動作之後多一次 paste。
- **★**：「證據鏈自相矛盾嗰陣，真相一定喺矛盾後面——但最好係自己講出嚟，唔係畀人逼出嚟。」

### M3-J14 - 三劇本全實戰

- **Choice**：以 workflow_dispatch 人手觸發做全部部署，三個 plan gate 劇本喺生產各跑一次。
- **Options**：① 淺嘗 warm 就收工（no-op/cold 未驗）② 全劇本＋rollback drill＋destroy-to-zero（揀咗佢）。
- **Rationale**：warm（49523329883，count=2，:4→:5）、no-op（49524409946，count=0）、cold（49541058894，count=4，:8——destroy-to-zero 之後零人手由零拉起）＋rollback 雙方向（:5→:6 m2b→:7 sha-9d7a895）。每個劇本都有 run ID、gate 行、AWS-truth 讀回、本機 curl 四重證據。
- **Cost**：多幾次 run＋一晚 platform 計費（final destroy-to-zero 已歸零）。
- **★**：「『Platform 冇咗，一條 workflow 由零拉起成個 app』——呢句係成個 M3 嘅電梯演講。」

# 2026-12-23 · M4 收官批次

&gt; 本批次四條：agent 交付判斷（M4-J1）、guard 升級（M4-J2）、compose race 修復（M4-J3）、spec 衝突上報裁定（M4-J4）。M4 係第一個「人類擁有合約、agent 擁有實作」嘅 milestone。

## M4-J1 — 將 frontend 建造交俾 Agent，人類擁有合約同驗證

- **Choice**：M4 React frontend 交俾 Kimi Code 喺 contract 下建造；Ricky 擁有合約 + 驗證，唔逐行理解代碼
- **Options**：(a) 自己寫逐行理解——時間成本最高，同目標職位 Cloud Infra 唔對焦；(b) 唔做 frontend——demo 說服力弱；(c) Agent 建造 + 人手驗證 ✓
- **Rationale**：目標職位係 Cloud Infra；frontend 嘅價值係 demo 承載層，唔係深度技能證據。合約先於實作——golden vectors 喺 2026-11-09 已凍結，係客觀錨
- **Cost**：要誠實定位——面試唔可以講成「我 build 咗個 frontend」，係「I specified and verified an agent-built frontend」
- **★**：高——展示 judgment：知道邊啲自己寫、邊啲交出去、點樣保持控制

## M4-J2 — Guard 升級：由禁欄位名改為禁計算原語

- **Choice**：grep guard 由 `irr|bisect|npv`（欄位名）改為 `Math\.|\*\*|\.reduce\(`（計算原語）
- **Options**：(a) 保留原 guard——逼 agent 用動態 key 繞過 = obfuscation；(b) 完全唔設 guard——失咗架構紅線；(c) 升級 guard ✓
- **Rationale**：原 guard 出現反效果——代碼要 obfuscate 自己先過到，guard 本身變咗負債。禁原語先真正守住「計算喺 engine，唔喺 frontend」
- **Cost**：guard 要諗，唔係隨手寫——每次設 guard 都要問「有冇正當用途會誤中」
- **★**：中高——展示 contract design 嘅成熟度

## M4-J3 — Compose race：depends_on 需要 condition: service_healthy

- **Choice**：`depends_on` 加 `condition: service_healthy`，確保 backend healthy 先起 frontend
- **Options**：(a) 保持原樣——依賴 timing，時好時壞；(b) 加 sleep hack——治標；(c) 正確 condition ✓
- **Rationale**：`depends_on` 無 condition 只排 startup 順序，唔保證 readiness——acceptance curl 502 係直接證據。Agent 報告 green ≠ verified green：同一條 curl，agent timing 過、Ricky 本機 fail
- **Cost**：無——一行 YAML
- **★**：高——depends_on ordering vs readiness 係經典 follow-up 題

## M4-J4 — Agent 上報 spec 衝突，合約擴展由人類裁定

- **Choice**：Agent 發現 spec 缺口（frontend 需要 outlay/loan/leverage summary），上報後由 Ricky 裁定擴展 engine contract（加 `projection_summary()`），唔准改 tests
- **Options**：(a) agent 自行發揮——灰色地帶失控；(b) agent 改 tests 配合——違反合約先於實作；(c) 上報 + 人類裁定合約擴展 ✓
- **Rationale**：tests 係 contract，spec 缺口唔係 agent 修改 contract 嘅理由。擴展後即刻用 2026-11-09 凍結 vectors 全精度驗證（outlay_usd −23961.783439490446 命中）
- **Cost**：需要一次來回溝通，agent 停低等裁定
- **★**：高——spec-first 嘅 live 實例：agent 遇到灰色地帶時嘅正確處理