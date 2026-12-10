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
