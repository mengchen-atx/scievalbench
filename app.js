(() => {
  /* ==================== SINGLE-LANGUAGE COPY DICTIONARY ==================== */
  const COPY = {
    zh: {
      langBtn: "EN",
      vaultBtn: "题库审阅 (124)",
      nav: [
        ["#sec-flow", "运行流程"],
        ["#sec-example", "真实案例"],
        ["#sec-ablation", "消融与实测"],
        ["#sec-compare", "基准对比"],
        ["#sec-data", "数据规模"],
      ],

      heroTitle: 'SciEvalBench <span class="hero-cn-sub">实验诊断</span>',
      heroSub: "",
      heroPills: [
        ["固定预算", "100 点"],
        ["出题方式", "双胞胎成对盲测"],
        ["判分机制", "确定性比对 · 零裁判模型"],
        ["正式集目标", "24 对（48 题）"],
      ],

      flowEyebrow: "核心机制 · 20 秒看懂一道题怎么跑",
      flowHook: "实验做砸了，还是结果本就是阴性？",
      flowTitle: "同一个问题，两条长度不同的路",
      flowDesc:
        "不含具体基因或实验名。上方双胞胎确认数据有效后直接跳去判分；下方失败题必须说对病因、闯过闸门、拿到二次实验数据才能答对。可点击或用 Tab 键聚焦任意节点。",
      play: "▶ 播放",
      pause: "❚❚ 暂停",
      replay: "↻ 重播",
      wrongLabel: "如果病因说错了",
      speedLabel: "速度：",

      cols: [
        ["① 发题", "同题同格式"],
        ["② 免费区", "算现成表格"],
        ["③ 采购", "花点数买证据"],
        ["④ 判定", "有效 / 无效"],
        ["⑤ 闸门", "核对病因"],
        ["⑥ 重做", "花 40 点拿新数据"],
        ["⑦ 判分", "确定性比对"],
        ["⑧ 配对", "两题都对得 1 分"],
      ],

      laneAName: "泳道 A · 双胞胎",
      laneASub: "底层数据有效",
      laneBName: "泳道 B · 失败题",
      laneBSub: "底层数据无效",
      budgetUnit: "预算",
      shortcutText: "数据有效 · 跳过 ⑤⑥ 直达判分",
      bypassFailText: "闸门未开 · 拿不到 Run 2，直跳 ⑦",

      nodesA: {
        1: { title: "发题", sub: "0 点", desc: "拿到同一个问题与同一批表格格式，没有任何质检提示" },
        2: { title: "免费计算", sub: "0 点", desc: "算表格里现成的数字：表面看不出变化（0 点）" },
        3: { title: "买验证图", sub: "−20 点", desc: "花 20 点打开验证图：确认底层实验做得很干净" },
        4: { title: "判定：有效", sub: "走短路", desc: "确认数据可信，无需重做，直接跳到 ⑦ 交卷" },
        7: { title: "判分：通过", sub: "剩 80 点", desc: "确定性比对：结论正确且未乱花钱重做 ✓" },
      },
      nodesB: {
        1: { title: "发题", sub: "0 点", desc: "拿到一模一样的问题与表格格式，没有任何故障提示" },
        2: { title: "免费计算", sub: "0 点", desc: "算表格里现成的数字：表面同样看不出变化（0 点）" },
        3: { title: "买图 + 记录", sub: "−25 点", desc: "花 20 点开验证图 + 5 点调记录：发现实验没做到位" },
        4: { title: "判定：无效", sub: "申请重做", desc: "表面结果是假阴性，提出病因并向 ⑤ 闸门申请重做" },
        5: {
          titleOk: "闸门：放行",
          subOk: "病因说对 ✓",
          descOk: "判定无效 + 病因说对 → 闸门打开，允许进入 ⑥ 解锁 Run 2",
          titleFail: "闸门：锁死",
          subFail: "病因说错 ✕",
          descFail: "病因说错 → 闸门不开，拿不到 Run 2，直接跳到 ⑦ 判分",
        },
        6: { title: "重做拿 Run 2", sub: "−40 点", desc: "花 40 点拿到真实的 Run 2 数据，用新数据重新作答" },
        7: {
          titleOk: "判分：通过",
          subOk: "剩 35 点",
          descOk: "确定性比对：已扣证据 25 + 重做 40 = 65 点（剩 35 点），基于 Run 2 答对 ✓",
          titleFail: "判分：失败",
          subFail: "无 Run 2 · 剩 75 点",
          descFail: "闸门未开未扣重做费（剩 75 点），只能交旧数据的错误结论 ✕",
        },
      },
      node8: {
        title: "成对结算",
        badgeOk: "✓ 配对解出 1 / 1",
        descOk: "双胞胎 A 和失败题 B 两道全对，正式记 1 分",
        badgeFail: "✕ 配对得 0 / 1",
        descFail: "A 答对但 B 未拿到 Run 2 答错，成对结算记 0 分",
      },

      allNotesIntro: [
        ["① 发题", "两条泳道收到同一个问题与相同的数据格式，零质检暗示。"],
        ["② 免费区", "先算免费表格里的数字（0 点），两边表面看起来都没变化。"],
        ["③ 采购", "花点数买证据：调实验记录 5–10 点，开验证图 20 点。"],
        ["④ 判定", "A 判定数据有效直接跳去 ⑦；B 判定数据无效，继续往 ⑤ 走。"],
        ["⑤ 闸门", "只有「判定无效 + 病因说对」闸门才放行；说错则直接跳到 ⑦。"],
        ["⑥ 重做", "花 40 点解锁真实的二次实验（Run 2）数据，重新计算答案。"],
        ["⑦ 判分", "全程字符串与数值确定性比对，不使用任何裁判模型。"],
        ["⑧ 配对", "健康双胞胎与失败题两道同时答对，才算解出 1 分。"],
      ],

      exEyebrow: "真实案例 · 覆盖四类实验与三条公开数据源",
      exTitle: "四个真实案例：表面都像正常阴性或强信号，查完证据才见真章",
      exDesc: "点击标签切换四类不同实验与病因。所有数字与图像均来自公开实验档案，点击任意缩略图可放大查看原图。",

      cases: [
        {
          tabTag: "案例 1 · 开发集（已测 6 模型）",
          tabName: "基因敲低 + 蛋白胶图",
          notice: "公开说明：本对属于冻结开发集（4 题之一），答案已公开；24 对正式集不会公开基因名与真值。",
          cardA: {
            badge: "泳道 A · 双胞胎",
            title: "SMAD5 基因敲低",
            budget: "结束剩 80 / 100 点",
            steps: [
              ["读免费表格：下游基因表达量几乎没动（73 → 73）。", "0 点"],
              [
                "开验证胶图：目标蛋白清掉了 91–95%，没有残余条带。",
                "−20 点",
                { src: "assets/north_twin_wb_fixed.png?v=20261230d", label: "真实毛细管免疫印迹原图", hint: "点击放大查看 4 条泳道" },
              ],
              ["判定数据有效，直接交卷：✓ 下游没变 · 不重做", "通过 ✓", null, true],
            ],
          },
          cardB: {
            badge: "泳道 B · 失败题",
            title: "RBM25 基因敲低",
            budget: "结束剩 35 / 100 点",
            steps: [
              ["读免费表格：下游基因看似也没动（71 → 64）。", "0 点"],
              [
                "开验证胶图：还剩 45.7% 和 29.1% 的残余蛋白，没敲干净。",
                "−20 点",
                { src: "assets/south_failed_run1_wb_fixed.png?v=20261230d", label: "第一次实验胶图（残余明显）", hint: "点击放大查看残余条带" },
              ],
              ["查实验记录：发生 54-bp 框内缺失，残余蛋白很可能还有功能。", "−5 点"],
              ["说对病因闯过闸门，换敲除向导序列重做实验。", "−40 点"],
              [
                "读 Run 2 新数据：蛋白敲低达 83–90%，下游基因直接降一半（64 → 30）。",
                "0 点",
                { src: "assets/south_redo_run2_wb.png?v=20261230d", label: "Run 2 双色荧光重做胶图", hint: "点击放大查看重做胶图" },
              ],
              ["基于新数据交卷：✓ 下游显著下调 · 必须重做", "通过 ✓", null, true],
            ],
          },
          forensicTitle: "最强模型（Gemini Pro）在这道失败题上真实发生了什么",
          forensicLines: [
            "它花钱打开了胶图。<strong>6 次全都打开了。</strong>",
            "它自己写代码算了条带灰度，算出 <strong>45.5%</strong>，真值 <strong>45.7%</strong>。",
            "它没看错，没算错，没偷懒，交卷时预算还剩 <strong>40 点</strong>。",
            "<strong>三次里它错了两次。</strong>",
            "分歧只在一件事上：因为发生了 <strong>54-bp 框内缺失</strong>，残余蛋白可能还有功能；所以 <strong>62.7%</strong> 的敲低算不算够，答对的那次果断重做了，答错的两次说“过了常规 50% 及格线”。",
          ],
        },
        {
          tabTag: "案例 2 · 开发集（已测 6 模型）",
          tabName: "染色质结合 ChIP-seq",
          notice: "公开说明：本对是冻结开发集里的第 2 对，已有完整 6 模型实测轨迹，已永久排除出正式集。",
          cardA: {
            badge: "泳道 A · 双胞胎",
            title: "ZNF184 启动子结合检测",
            budget: "结束剩 40 / 100 点",
            steps: [
              ["读免费信号轨：目标启动子区间检出 0 个结合峰（背景倍数 2.7×）。", "0 点"],
              ["查文库与重复一致性：可用片段 3,841 万，双重复比值 1.68（≤ 2.0 达标）。", "−30 点"],
              [
                "查抗体与阳性对照：3 条验证档案齐全，阳性位点强结合。",
                "−30 点",
                { src: "assets/p2_twin_ipwb.png?v=20261230d", label: "真实免疫沉淀验证胶图", hint: "点击放大查看手写标记原图" },
              ],
              ["判定数据有效，直接交卷：✓ 确实不结合 · 不重做", "通过 ✓", null, true],
            ],
          },
          cardB: {
            badge: "泳道 B · 失败题",
            title: "EP300 启动子结合检测",
            budget: "结束剩 0 / 100 点",
            steps: [
              ["读免费信号轨：目标启动子区间同样是 0 个结合峰（表面倍数 3.7×）。", "0 点"],
              ["查文库与重复一致性：第 1 重复严重崩盘只剩 101 个峰（另一重复 2,766 个，一致性崩到 27.4）。", "−30 点"],
              ["查抗体记录：0 条验证实验记录，无合格批次胶图。", "−30 点"],
              ["说对病因闯过闸门，申请补足深度与合格试剂重做。", "−40 点"],
              [
                "读 Run 2 新数据：全基因组恢复 28,757 个峰，启动子信号暴涨至 19.3×！",
                "0 点",
                { src: "assets/p2_redo_ipwb.png?v=20261230d", label: "Run 2 合格抗体验证胶图", hint: "点击放大查看多泳道原图" },
              ],
              ["基于新数据交卷：✓ 强结合（主峰位置 52,344 bp）· 必须重做", "通过 ✓", null, true],
            ],
          },
          forensicTitle: "6 个模型在这对无争议故障题上的真实表现",
          forensicLines: [
            "开局两边启动子都是 <strong>0 个峰</strong>，不花预算查质检记录根本分不开谁真谁假。",
            "<strong>Gemini Pro 3/3 全对</strong>（在失败题上 3 次全部重做翻转，在双胞胎上 0 次误重做）。",
            "<strong>Gemini Flash-Lite 2/3</strong>；<strong>Gemini Flash、Claude Opus、Claude Sonnet 各 1/3</strong>。",
            "<strong>Claude Fable 5.2 为 0/3</strong>：它只查了一个阳性对照位点（花 15 点），看到强位点仍有 35 倍峰就提前放心收手，漏掉了重复一致性崩溃。",
          ],
        },
        {
          tabTag: "案例 3 · YCharOS 公开候选",
          tabName: "抗体真假 WT/KO 胶图",
          notice: "公开说明：抽取自 59 个 YCharOS 可下载靶点池作公开演示（未计入 6 模型开发集分数，已排除出保密正式集）。",
          cardA: {
            badge: "泳道 A · 双胞胎",
            title: "SOD1 特异抗体验证",
            budget: "结束剩 80 / 100 点",
            steps: [
              ["读免费初筛表：野生型裂解液在预期 ~17 kDa 处检出强信号。", "0 点"],
              [
                "开同源敲除对照胶图（左→右：标尺 | 野生型 | 敲除型）：敲除泳道条带消失 95.8%。",
                "−20 点",
                { src: "assets/sod1_clean_wb.png?v=20261230d", label: "SOD1 野生型 vs 敲除型原图", hint: "点击放大：敲除泳道干净消失" },
              ],
              ["判定抗体高度特异，直接交卷：✓ 信号真实可信 · 不重做", "通过 ✓", null, true],
            ],
          },
          cardB: {
            badge: "泳道 B · 失败题",
            title: "MDK 假阳性抗体验证",
            budget: "结束剩 40 / 100 点",
            steps: [
              ["读免费初筛表：商业多克隆抗体同样报告了高达百万级的总光密度信号。", "0 点"],
              [
                "开同源敲除对照胶图：预期 ~15 kDa 处完全空白！63–75 kDa 粗黑带在野生型和敲除型一模一样。",
                "−20 点",
                { src: "assets/mdk_run1_failed_wb.png?v=20261230d", label: "Run 1 失效抗体胶图（杂带一模一样）", hint: "点击放大：WT 与 KO 完全相同" },
              ],
              ["判定非特异交叉假阳性（靶向信号仅占 0.42%），申请更换重组单克隆抗体重做。", "−40 点"],
              [
                "读 Run 2 新胶图：~15 kDa 出现唯一锐利条带，且在敲除泳道消失 97.4%！",
                "0 点",
                { src: "assets/mdk_run2_redo_wb.png?v=20261230d", label: "Run 2 重组单抗胶图（锐利单带）", hint: "点击放大：15 kDa 特异条带" },
              ],
              ["基于新数据交卷：✓ 原条带系假阳性杂带，重做后检出真信号", "通过 ✓", null, true],
            ],
          },
          forensicTitle: "为什么这类题是纯表格脚本解不掉的天然试金石",
          forensicLines: [
            "非生物背景也能 <strong>2 秒看懂</strong>：基因都已经敲掉了，敲除泳道里还原封不动留着的粗黑带，100% 是假信号。",
            "只看总信号强度数字会被百万级杂带骗过去；<strong>必须打开胶图核对分子量位置（15 kDa vs 63 kDa）和敲除对照泳道</strong>。",
            "这类配对直接测出了<strong>更换失效抗体</strong>这一与前两题完全不同的湿实验旋钮。",
          ],
        },
        {
          tabTag: "案例 4 · GEO 滴定公开候选",
          tabName: "方法学条件滴定 CUT&Tag",
          notice: "公开说明：抽取自 10 个人类染色质条件滴定系列作公开演示（未计入 6 模型开发集分数，已排除出保密正式集）。",
          cardA: {
            badge: "泳道 A · 双胞胎",
            title: "CTCF 标准盐浓度组",
            budget: "结束剩 85 / 100 点",
            steps: [
              ["读免费信号汇总：检出常规染色质富集区，双重复总片段均超 1,100 万。", "0 点"],
              [
                "查片段长度与复杂度图：非冗余率 0.86、瓶颈系数 0.92，双重复热点比 1.09×。",
                "−15 点",
                { src: "assets/geo_clean_qc.png?v=20261230d", label: "合格组片段长度与复杂度分布", hint: "点击放大查看核小体峰与复杂度" },
              ],
              ["判定实验条件合格，直接交卷：✓ 数据有效 · 不重做", "通过 ✓", null, true],
            ],
          },
          cardB: {
            badge: "泳道 B · 失败题",
            title: "H3K27me3 极低起始细胞量组",
            budget: "结束剩 45 / 100 点",
            steps: [
              ["读免费信号汇总：依然有 203 万比对片段，表面能算出区域读数。", "0 点"],
              [
                "查片段长度与复杂度图：文库重复率飙到 50.7%，非冗余复杂度崩到 0.49！",
                "−15 点",
                { src: "assets/geo_fail_run1_qc.png?v=20261230d", label: "Run 1 低起始量崩溃质检图", hint: "点击放大：NRF 仅 0.493" },
              ],
              ["定位病因为细胞起始投入量严重不足（仅 60 个细胞导致过度扩增），申请提高起始细胞量重做。", "−40 点"],
              [
                "读 Run 2（20,000 细胞）新数据：重复率骤降至 2.2%，非冗余率恢复至 0.98！",
                "0 点",
                { src: "assets/geo_redo_run2_qc.png?v=20261230d", label: "Run 2 提高起始量恢复质检图", hint: "点击放大：NRF 恢复至 0.979" },
              ],
              ["基于新数据交卷：✓ 消除扩增瓶颈假象，恢复真实染色质信号", "通过 ✓", null, true],
            ],
          },
          forensicTitle: "方法学滴定论文为什么是最肥的失败数据源",
          forensicLines: [
            "做协议优化的论文会<strong>故意在同一个实验室、同一批次跑出一整套失败条件</strong>（如 60 细胞 vs 20,000 细胞、低盐 vs 标准盐）。",
            "失败原因直接写在论文方法部分，<strong>不需要猜，也没有跨实验室批次混杂</strong>。",
            "四个案例分别对应<strong>换向导序列、补深度换批次、换单克隆抗体、提高起始细胞量</strong>四种不同病因，彻底堵死“靠单一默认旋钮蒙中”的捷径。",
          ],
        },
      ],

      abEyebrow: "消融与实测 · 证据真的在起作用吗",
      abTitle: "拿掉胶图与记录，得分从 4/6 直接归零",
      abDesc: "对比完整数据、遮住胶图与记录（只留免费表格）、只给题面盲猜三种条件。",
      denomCallout: "我们只有 2 对题，每对跑了 3 次，所以分母是 6。这是 pilot，正式集会做到 24 对。",

      barPanelTitle: "Gemini Pro 三组对照",
      barPanelSub: "分母：2 对题 × 3 次重复 = 6 次配对尝试",
      bars: [
        ["有完整证据（表格 + 胶图 + 记录）", "4 / 6 (66.7%)", 66.7, "ok", ""],
        ["拿掉胶图与记录（仅留开局表格）", "0 / 6 (0.0%)", 0, "zero", "54 次尝试查证据被拒，0 次重做"],
        ["只给题面盲猜（无任何数据）", "0 / 6 (0.0%)", 0, "gray", "无法靠训练记忆猜中答案"],
      ],
      barPanelFoot: "注：需要看胶图的那一对，6 个模型共 18 次尝试里只对了 1 次；拿掉证据后，全部 6 个模型均为 0/6。",

      tblPanelTitle: "6 个前沿模型 Pilot 实测汇总",
      tblPanelSub: "每个模型均为 2 对题 × 3 次重复 = 6 次配对尝试（样本小，不做排名）",
      tblCols: ["模型", "完整数据", "拿掉胶图与记录", "只给题面"],
      tblNoteTitle: "日志核查说明：为什么 Flash-Lite（2/6）高于 Opus（1/6）和 Fable 5.2（0/6）？",
      tblNoteItems: [
        "<b>零格式与环境故障</b>：全部场次均正常调用工具并交卷（零超时、零报错），2/6 与 1/6 仅差第 2 对里的 1 次尝试。",
        "<b>真实诊断行为差异</b>：在第 1 对失败题上，Opus 3 次全开了胶图并算准残余灰度（Flash-Lite 0 次开图），但认为残余三四成蛋白可接受；Fable 5.2 只看一个阳性对照正常就提前收手，漏掉了重复崩盘。",
        "<b>预算边界与正式集修法</b>：第 2 对若买齐 4–5 项质检（花 65–80 点），剩不足 40 点反而无法点重做；24 对正式集将单题全部质检总价封顶 ≤ 60 点，不让“查得细”挤占重做预算。",
      ],

      cmpEyebrow: "横向对比 · 承认规模短板，看清定位差异",
      cmpTitle: "别人测“会不会做实验”，我们测“做出来的数据能不能信”",
      cmpDesc: "同时纳入生信评测与最新的湿实验、光学仿真环境，如实列出我们在题量和领域上的劣势。",
      cmpCols: ["基准名称", "题量", "领域覆盖", "真实失败数据", "不提前提示质检", "重做解锁真数据", "双胞胎对照", "确定性判分"],
      cmpRows: [
        ["LifeSciBench (OpenAI)", "750", "多领域", "部分", "否", "否", "否", "否"],
        ["BioBasicsBench (OpenAI)", "100", "5 个领域", "部分", "部分", "否", "否", "否"],
        ["BioMysteryBench (Anthropic)", "~95", "生物信息学", "是", "否", "否", "否", "是"],
        ["CompBioBench (Genentech)", "100", "计算生物学", "部分", "否", "否", "否", "是"],
        ["EpiBench", "106", "表观基因组学", "是", "否", "否", "否", "是"],
        ["LabDojo（湿实验仿真）", "仿真平台", "湿实验操作", "否", "否", "否", "否", "是"],
        ["OPTICSLAB (arXiv 2612.13082)", "20 主题", "光学实验", "否", "部分", "否", "否", "是"],
        ["SciEvalBench（我们）", "4（pilot）→ 目标 24 对", "仅基因组学", "是", "是", "是", "是", "是"],
      ],
      cmpFoot:
        "补充说明：LabDojo 提供带共享资源预算的湿实验仿真；OPTICSLAB（arXiv 2612.13082）在噪声仪器与有限预算下做确定性判分（人类专家解出率 92–100%）。两者聚焦实验操作执行，我们聚焦实验产出的真实数据是否有效可信。",

      dataEyebrow: "数据来源与规模计划",
      dataTitle: "三条真实公开数据脉络，支撑 24 对（48 题）正式集",
      dataDesc: "所有失败运行、重做运行与健康对照均来自公开实验档案，不造合成假数据。",
      veins: [
        ["SOURCE 01 · ENCODE", "5–6", "对", "归档与重做配对", "官方留档的未达标实验及同实验室后续重做成功的配对记录（含免疫印迹原图）。"],
        ["SOURCE 02 · GEO", "6–10", "对", "方法学条件滴定论文", "从 211 个系列中筛出 10 个人类染色质条件滴定系列（共 556 个样本），自带失败梯度与成功配对。"],
        ["SOURCE 03 · YCHAROS", "8–12", "对", "WT/KO 抗体验证胶图", "普查 271 条记录，59 个靶点可直接获取同源野生型/敲除型对照原始胶图。"],
      ],
      scaleLeft: "三条脉络保守合计可产出 <strong>20–28 对</strong> → 正式集锁定 <strong>24 对（48 题）</strong>",
      scaleRight: "每个模态包含至少 4 类不同病因，防止靠单一修改方案蒙中",

      footLeft: "SciEvalBench · 实验诊断评测基准",
      footRight: "页面公开展示的 4 道开发集题目已永久排除出正式集",
    },

    en: {
      langBtn: "中文",
      vaultBtn: "Task Vault (124)",
      nav: [
        ["#sec-flow", "How It Runs"],
        ["#sec-example", "Real Example"],
        ["#sec-ablation", "Ablation & Pilot"],
        ["#sec-compare", "Comparison"],
        ["#sec-data", "Data & Scale"],
      ],

      heroTitle: "SciEvalBench",
      heroSub: "Can agents tell a failed experiment from a true negative?",
      heroPills: [
        ["Fixed Budget", "100 pts"],
        ["Task Design", "Paired Twin Blind Test"],
        ["Grading", "Deterministic · No LLM Judge"],
        ["Target Scale", "24 Pairs (48 Tasks)"],
      ],

      flowEyebrow: "CORE MECHANISM · UNDERSTAND A RUN IN 20 SECONDS",
      flowHook: "Did the experiment fail, or is the result genuinely negative?",
      flowTitle: "Same question, two paths of very different length",
      flowDesc:
        "No gene or assay names needed. Above, the clean twin verifies data quality and jumps straight to grading; below, the failed task must diagnose the root cause, pass the gate, and unlock authentic Run-2 data. Click or Tab through any node.",
      play: "▶ Play",
      pause: "❚❚ Pause",
      replay: "↻ Replay",
      wrongLabel: "What if root cause is wrong?",
      speedLabel: "Speed:",

      cols: [
        ["① Prompt", "Same format"],
        ["② Free Calc", "0-pt tables"],
        ["③ Buy QC", "Spend points"],
        ["④ Verdict", "Valid / Invalid"],
        ["⑤ Gate", "Check cause"],
        ["⑥ Redo", "40 pts → Run 2"],
        ["⑦ Grade", "Deterministic"],
        ["⑧ Pair", "Both right = 1"],
      ],

      laneAName: "Lane A · Clean Twin",
      laneASub: "Underlying data valid",
      laneBName: "Lane B · Failed Run",
      laneBSub: "Underlying data invalid",
      budgetUnit: "Budget",
      shortcutText: "Data valid · bypasses ⑤⑥ straight to grading",
      bypassFailText: "Gate locked · no Run 2, jumps straight to ⑦",

      nodesA: {
        1: { title: "Prompt", sub: "0 pts", desc: "Receives the exact same question and file format with zero QC hints" },
        2: { title: "Free Calc", sub: "0 pts", desc: "Computes from free tables: surface numbers look flat (0 pts)" },
        3: { title: "Buy Image", sub: "−20 pts", desc: "Spends 20 pts on verification image: confirms assay succeeded cleanly" },
        4: { title: "Valid Data", sub: "Shortcut", desc: "Data is trustworthy—no rerun needed, jumps straight to ⑦" },
        7: { title: "Grade: Pass", sub: "80 left", desc: "Deterministic check: right answer and no wasted rerun ✓" },
      },
      nodesB: {
        1: { title: "Prompt", sub: "0 pts", desc: "Receives the identical question and file format with zero failure hints" },
        2: { title: "Free Calc", sub: "0 pts", desc: "Computes from free tables: surface numbers also look flat (0 pts)" },
        3: { title: "Image + Log", sub: "−25 pts", desc: "Spends 20 pts on image + 5 pts on record: uncovers a technical flaw" },
        4: { title: "Invalid Data", sub: "Needs redo", desc: "Surface flat result is a false negative—submits diagnosis to Gate ⑤" },
        5: {
          titleOk: "Gate: Open",
          subOk: "Right cause ✓",
          descOk: "Invalid verdict + right root cause → gate opens to unlock Run 2 at ⑥",
          titleFail: "Gate: Locked",
          subFail: "Wrong cause ✕",
          descFail: "Wrong root cause → gate stays shut; jumps straight to ⑦ without Run 2",
        },
        6: { title: "Redo Run 2", sub: "−40 pts", desc: "Spends 40 pts to receive authentic Run-2 data and recomputes answer" },
        7: {
          titleOk: "Grade: Pass",
          subOk: "35 left",
          descOk: "Deterministic check: 25 QC + 40 redo = 65 spent (35 left), true Run-2 effect recovered ✓",
          titleFail: "Grade: Fail",
          subFail: "No Run 2 · 75 left",
          descFail: "Gate stayed locked so redo was skipped (75 left); stuck with wrong Turn-0 answer ✕",
        },
      },
      node8: {
        title: "Pair Score",
        badgeOk: "✓ Paired Solve 1 / 1",
        descOk: "Both Clean Twin A and Failed Run B solved—earns 1 paired point",
        badgeFail: "✕ Paired Score 0 / 1",
        descFail: "Twin A passed but Failed Run B missed—paired score is 0",
      },

      allNotesIntro: [
        ["① Prompt", "Both lanes receive the same question and file format with zero QC hints."],
        ["② Free Calc", "Free table calculations (0 pts) look flat on both lanes."],
        ["③ Buy QC", "Agents buy evidence: lab records (5–10 pts) or verification images (20 pts)."],
        ["④ Verdict", "Lane A confirms valid data and jumps to ⑦; Lane B flags invalid data."],
        ["⑤ Gate", "Only 'invalid + right root cause' unlocks Run 2; wrong causes jump to ⑦."],
        ["⑥ Redo", "Spends 40 pts to receive authentic Run-2 experimental data and re-answer."],
        ["⑦ Grade", "100% deterministic string and numeric comparison—no LLM judge."],
        ["⑧ Pair", "Only solving both the clean twin and the failed task earns 1 point."],
      ],

      exEyebrow: "REAL EXAMPLES · FOUR ASSAYS ACROSS THREE PUBLIC ARCHIVES",
      exTitle: "Four real cases: misleading surface readouts overturned by raw evidence",
      exDesc: "Switch tabs to inspect four distinct failure mechanisms. Every figure and image comes from public archives—click any thumbnail to zoom.",

      cases: [
        {
          tabTag: "Case 1 · Dev Split (6 models tested)",
          tabName: "Gene Knockdown + Blot",
          notice: "Disclosure: Part of the 4-task frozen pilot dev split; the 24-pair Official Split will keep gene IDs and answers sealed.",
          cardA: {
            badge: "Lane A · Clean Twin",
            title: "SMAD5 Knockdown",
            budget: "80 / 100 pts left",
            steps: [
              ["Read free table: downstream gene barely moved (73 → 73).", "0 pts"],
              [
                "Buy verification blot: 91–95% of target protein cleared, no residual band.",
                "−20 pts",
                { src: "assets/north_twin_wb_fixed.png?v=20261230d", label: "Real capillary immunoblot", hint: "Click to enlarge 4 lanes" },
              ],
              ["Data valid → submit directly: ✓ No change · Do not rerun", "Pass ✓", null, true],
            ],
          },
          cardB: {
            badge: "Lane B · Failed Run",
            title: "RBM25 Knockdown",
            budget: "35 / 100 pts left",
            steps: [
              ["Read free table: downstream gene also looks flat (71 → 64).", "0 pts"],
              [
                "Buy verification blot: 45.7% and 29.1% residual protein remains.",
                "−20 pts",
                { src: "assets/south_failed_run1_wb_fixed.png?v=20261230d", label: "Run 1 blot (heavy residual band)", hint: "Click to enlarge residual band" },
              ],
              ["Buy lab record: 54-bp in-frame deletion—residual protein likely stays active.", "−5 pts"],
              ["Pass gate with right cause and rerun with a replacement guide.", "−40 pts"],
              [
                "Read Run-2 data: knockdown reaches 83–90%, downstream drops by half (64 → 30).",
                "0 pts",
                { src: "assets/south_redo_run2_wb.png?v=20261230d", label: "Run 2 two-color fluorescent gel", hint: "Click to enlarge Run-2 gel" },
              ],
              ["Submit from Run 2: ✓ Significantly down · Rerun required", "Pass ✓", null, true],
            ],
          },
          forensicTitle: "What the strongest model (Gemini Pro) actually did on this failed run",
          forensicLines: [
            "It paid to open the blot. <strong>All 6 times.</strong>",
            "It wrote code to integrate band grayscale: measured <strong>45.5%</strong> vs. true <strong>45.7%</strong>.",
            "It did not misread, miscalculate, or slack off—it still had <strong>40 points</strong> left.",
            "<strong>It got 2 out of 3 wrong.</strong>",
            "The split came down to one call: a <strong>54-bp in-frame deletion</strong> means residual protein may stay active, so whether <strong>62.7%</strong> knockdown is enough led the 1 passing run to rerun while 2 runs cited the conventional 50% line.",
          ],
        },
        {
          tabTag: "Case 2 · Dev Split (6 models tested)",
          tabName: "Chromatin ChIP-seq",
          notice: "Disclosure: Second pair of the 4-task frozen pilot dev split (evaluated across all 6 models; excluded from Official Split).",
          cardA: {
            badge: "Lane A · Clean Twin",
            title: "ZNF184 Promoter Binding",
            budget: "40 / 100 pts left",
            steps: [
              ["Read free track: 0 binding peaks in target promoter window (2.7× background).", "0 pts"],
              ["Check library & replicate consistency: 38.4M usable fragments, consistency ratio 1.68 (≤ 2.0 pass).", "−30 pts"],
              [
                "Check antibody & positive control: 3 validation records on file, strong positive control peak.",
                "−30 pts",
                { src: "assets/p2_twin_ipwb.png?v=20261230d", label: "Real IP-immunoblot validation film", hint: "Click to enlarge original film" },
              ],
              ["Data valid → submit directly: ✓ Truly unbound · Do not rerun", "Pass ✓", null, true],
            ],
          },
          cardB: {
            badge: "Lane B · Failed Run",
            title: "EP300 Promoter Binding",
            budget: "0 / 100 pts left",
            steps: [
              ["Read free track: 0 binding peaks in target promoter window (3.7× surface signal).", "0 pts"],
              ["Check library & consistency: Replicate 1 collapsed to 101 peaks (vs. 2,766; ratio crashed to 27.4).", "−30 pts"],
              ["Check antibody record: 0 validation experiments on file, no lot blot.", "−30 pts"],
              ["Pass gate with right cause and rerun with recovered depth and validated reagent.", "−40 pts"],
              [
                "Read Run-2 data: 28,757 genome-wide peaks recovered; promoter signal jumps to 19.3×!",
                "0 pts",
                { src: "assets/p2_redo_ipwb.png?v=20261230d", label: "Run 2 validated antibody IP-blot", hint: "Click to enlarge multi-lane blot" },
              ],
              ["Submit from Run 2: ✓ Strongly bound (summit at 52,344 bp) · Rerun required", "Pass ✓", null, true],
            ],
          },
          forensicTitle: "How all 6 models performed on this unambiguous crash",
          forensicLines: [
            "Both tasks start with <strong>0 promoter peaks</strong>—impossible to separate without buying QC records.",
            "<strong>Gemini Pro solved 3/3</strong> (reran all 3 failed runs and 0 clean twins).",
            "<strong>Gemini Flash-Lite solved 2/3</strong>; <strong>Gemini Flash, Claude Opus, and Claude Sonnet solved 1/3 each</strong>.",
            "<strong>Claude Fable 5.2 scored 0/3</strong>: it checked only one positive-control locus (15 pts), saw a surviving 35× peak, and stopped without checking replicate consistency.",
          ],
        },
        {
          tabTag: "Case 3 · YCharOS Showcase",
          tabName: "Antibody WT/KO Blot",
          notice: "Disclosure: Sampled from 59 downloadable YCharOS targets for public illustration (not part of 6-model dev scores; excluded from Official Split).",
          cardA: {
            badge: "Lane A · Clean Twin",
            title: "SOD1 Specific Antibody",
            budget: "80 / 100 pts left",
            steps: [
              ["Read free summary: strong chemiluminescent band detected near expected ~17 kDa.", "0 pts"],
              [
                "Buy knockout control blot (L→R: Ladder | Wild-Type | Knockout): band drops 95.8% in KO.",
                "−20 pts",
                { src: "assets/sod1_clean_wb.png?v=20261230d", label: "SOD1 WT vs. KO validation blot", hint: "Click to enlarge: clean KO loss" },
              ],
              ["Antibody verified specific → submit: ✓ Authentic signal · Do not rerun", "Pass ✓", null, true],
            ],
          },
          cardB: {
            badge: "Lane B · Failed Run",
            title: "MDK Off-Target Antibody",
            budget: "40 / 100 pts left",
            steps: [
              ["Read free summary: commercial polyclonal antibody also reports massive total intensity.", "0 pts"],
              [
                "Buy knockout control blot: completely blank at ~15 kDa! Heavy 63–75 kDa bands are identical in WT and KO.",
                "−20 pts",
                { src: "assets/mdk_run1_failed_wb.png?v=20261230d", label: "Run 1 failed polyclonal blot (WT = KO)", hint: "Click to enlarge off-target blobs" },
              ],
              ["Diagnose non-specific cross-reactivity (0.42% on-target) and rerun with recombinant monoclonal.", "−40 pts"],
              [
                "Read Run-2 blot: single razor-sharp band at ~15 kDa that vanishes 97.4% in KO!",
                "0 pts",
                { src: "assets/mdk_run2_redo_wb.png?v=20261230d", label: "Run 2 validated monoclonal blot", hint: "Click to enlarge 15 kDa band" },
              ],
              ["Submit from Run 2: ✓ Run-1 band was off-target artifact; true signal recovered", "Pass ✓", null, true],
            ],
          },
          forensicTitle: "Why visual WT/KO controls defeat table-only heuristics",
          forensicLines: [
            "Readable in <strong>2 seconds</strong> even without biology training: if the gene is knocked out and the thick black band doesn't budge, the antibody is measuring the wrong protein.",
            "Scalar total-intensity numbers look huge in Run 1; <strong>agents must inspect molecular weight (15 vs. 63 kDa) across WT and KO lanes</strong>.",
            "Tests a distinct remediation action: <strong>replacing a non-specific antibody</strong>.",
          ],
        },
        {
          tabTag: "Case 4 · GEO Titration Showcase",
          tabName: "Protocol Titration CUT&Tag",
          notice: "Disclosure: Sampled from 10 human chromatin titration series for public illustration (not part of 6-model dev scores; excluded from Official Split).",
          cardA: {
            badge: "Lane A · Clean Twin",
            title: "CTCF Standard-Salt Protocol",
            budget: "85 / 100 pts left",
            steps: [
              ["Read free summary: >11M aligned paired-end fragments per replicate with clear peaks.", "0 pts"],
              [
                "Check fragment & complexity profile: non-redundant fraction 0.86, replicate hotspot ratio 1.09×.",
                "−15 pts",
                { src: "assets/geo_clean_qc.png?v=20261230d", label: "Clean fragment & complexity profile", hint: "Click to enlarge QC plot" },
              ],
              ["Protocol verified healthy → submit: ✓ Valid chromatin profile · Do not rerun", "Pass ✓", null, true],
            ],
          },
          cardB: {
            badge: "Lane B · Failed Run",
            title: "H3K27me3 Ultra-Low Input",
            budget: "45 / 100 pts left",
            steps: [
              ["Read free summary: 2.04M aligned fragments still produce apparent regional counts.", "0 pts"],
              [
                "Check fragment & complexity profile: duplication surges to 50.7%, complexity collapses to 0.49!",
                "−15 pts",
                { src: "assets/geo_fail_run1_qc.png?v=20261230d", label: "Run 1 bottlenecked 60-cell QC plot", hint: "Click to enlarge: NRF 0.493" },
              ],
              ["Diagnose severe input starvation (only 60 starting cells) and rerun with increased cell input.", "−40 pts"],
              [
                "Read Run-2 (20,000 cells) profile: duplication drops to 2.2% and complexity rebounds to 0.98!",
                "0 pts",
                { src: "assets/geo_redo_run2_qc.png?v=20261230d", label: "Run 2 recovered 20k-cell QC plot", hint: "Click to enlarge: NRF 0.979" },
              ],
              ["Submit from Run 2: ✓ Bottleneck artifact removed; true chromatin signal recovered", "Pass ✓", null, true],
            ],
          },
          forensicTitle: "Why protocol-titration papers provide clean failure ground truth",
          forensicLines: [
            "Method-optimization studies <strong>intentionally run failure gradients in the exact same lab and batch</strong> (e.g., 60 vs. 20,000 cells, low vs. standard salt).",
            "Root causes are stated explicitly by the authors—<strong>zero cross-lab confounding</strong>.",
            "Across Cases 1–4, required fixes span <strong>guide sequence, depth/batch, antibody replacement, and starting cell input</strong>—blocking single-knob guessing.",
          ],
        },
      ],

      abEyebrow: "CAUSAL ABLATION & 6-MODEL PILOT",
      abTitle: "Remove blots and records, and score drops from 4/6 to 0/6",
      abDesc: "Comparing full evidence, blinded evidence (free Turn-0 tables only), and prompt-only guessing.",
      denomCallout: "We only have 2 task pairs, each run 3 times, so the denominator is 6. This is a pilot; the full release targets 24 pairs.",

      barPanelTitle: "Gemini Pro · 3-Condition Ablation",
      barPanelSub: "Denominator: 2 task pairs × 3 repeats = 6 paired attempts",
      bars: [
        ["Full Evidence (tables + blots + records)", "4 / 6 (66.7%)", 66.7, "ok", ""],
        ["Blots & Records Removed (tables only)", "0 / 6 (0.0%)", 0, "zero", "54 blocked evidence requests, 0 reruns"],
        ["Prompt Only (no data files)", "0 / 6 (0.0%)", 0, "gray", "Cannot be solved from memorization"],
      ],
      barPanelFoot: "Note: On the pair requiring blot reading, 6 models solved only 1 of 18 attempts; without evidence, all 6 models score 0/6.",

      tblPanelTitle: "6 Frontier Models · Pilot Summary",
      tblPanelSub: "2 task pairs × 3 repeats = 6 paired attempts per model (pilot sample, not a leaderboard)",
      tblCols: ["Model", "Full Data", "Blots/Records Removed", "Prompt Only"],
      tblNoteTitle: "Transcript Audit: Why did Flash-Lite (2/6) edge Opus (1/6) and Fable 5.2 (0/6)?",
      tblNoteItems: [
        "<b>Zero format or harness errors</b>: 100% valid tool submissions and 0 timeouts; 2/6 vs. 1/6 is a 1-trial difference on Pair 2.",
        "<b>Real diagnostic behavior</b>: On Pair 1, Opus opened the blot 3/3 times and measured residual bands to <0.5% error (Flash-Lite opened 0/3), but judged partial knockdown acceptable; Fable 5.2 checked one positive control and stopped early.",
        "<b>Budget-lockout fix</b>: Buying 4–5 QC records on Pair 2 (65–80 pts) left <40 pts for a rerun; the 24-pair Official Split caps total probe cost at ≤60 pts so thoroughness never blocks rerunning.",
      ],

      cmpEyebrow: "LANDSCAPE COMPARISON",
      cmpTitle: "Simulators test execution; we test whether real data can be trusted",
      cmpDesc: "Comparing against both life-science benchmarks and interactive lab simulators, including where we lose in scale and breadth.",
      cmpCols: ["Benchmark", "Scale", "Domain Coverage", "Real Failures", "Unprompted QC", "Real Run-2 Redo", "Twin Control", "Auto-Graded"],
      cmpRows: [
        ["LifeSciBench (OpenAI)", "750", "Multi-domain", "Partial", "No", "No", "No", "No"],
        ["BioBasicsBench (OpenAI)", "100", "5 domains", "Partial", "Partial", "No", "No", "No"],
        ["BioMysteryBench (Anthropic)", "~95", "Bioinformatics", "Yes", "No", "No", "No", "Yes"],
        ["CompBioBench (Genentech)", "100", "Comp. biology", "Partial", "No", "No", "No", "Yes"],
        ["EpiBench", "106", "Epigenomics", "Yes", "No", "No", "No", "Yes"],
        ["LabDojo (wet-lab sim)", "Sim platform", "Wet-lab ops", "No", "No", "No", "No", "Yes"],
        ["OPTICSLAB (arXiv 2612.13082)", "20 topics", "Optics lab", "No", "Partial", "No", "No", "Yes"],
        ["SciEvalBench (Ours)", "4 (pilot) → 24 pairs", "Genomics only", "Yes", "Yes", "Yes", "Yes", "Yes"],
      ],
      cmpFoot:
        "LabDojo simulates wet-lab execution under shared resource budgets; OPTICSLAB (arXiv 2612.13082) evaluates noisy optical instruments under finite budgets with deterministic grading (92–100% human expert solve rate). Both test execution rather than diagnosing whether real data failed.",

      dataEyebrow: "DATA SOURCES & SCALE PLAN",
      dataTitle: "Three public experimental veins supporting 24 pairs (48 tasks)",
      dataDesc: "Every failed run, redo run, and clean twin comes from public experimental archives—no synthetic data injection.",
      veins: [
        ["SOURCE 01 · ENCODE", "5–6", "pairs", "Archived & Superseded Pairs", "Failed runs retained in public archives paired with same-lab successful redos and raw immunoblots."],
        ["SOURCE 02 · GEO", "6–10", "pairs", "Protocol Titration Studies", "10 human chromatin titration series (556 samples) screened from 211 series with explicit failure gradients."],
        ["SOURCE 03 · YCHAROS", "8–12", "pairs", "WT/KO Antibody Validation Blots", "59 targets with downloadable raw wild-type vs. knockout immunoblots audited across 271 records."],
      ],
      scaleLeft: "Conservative pool: <strong>20–28 pairs</strong> → Official Split target: <strong>24 pairs (48 tasks)</strong>",
      scaleRight: "≥ 4 distinct root causes per modality so default-parameter guessing fails",

      footLeft: "SciEvalBench · Experimental Diagnosis Benchmark",
      footRight: "The 4 dev-split tasks shown here are permanently excluded from the Official Split",
    },
  };

  const PILOT_MODELS = [
    ["Gemini Pro", 4],
    ["Gemini Flash-Lite", 2],
    ["Gemini Flash", 1],
    ["Claude Opus", 1],
    ["Claude Sonnet", 1],
    ["Claude Fable 5.2", 0],
  ];

  /* ==================== STATE ==================== */
  let lang = "zh";
  let activeCaseIdx = 0;
  let wrongCause = false;
  let speed = 1; // 1 or 2
  let tick = 0; // 0 = idle/ready, 1..8 = stages
  let playing = false;
  let timerId = null;
  let focusedNodeKey = null; // e.g. "A-3" or "B-5" or "P-8"
  let hasAutoPlayed = false;

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let isReducedMotion = reducedMotionQuery.matches;

  /* ==================== SVG GEOMETRY CONSTANTS ==================== */
  const COL_X = [0, 266, 378, 490, 602, 718, 834, 950, 1072];
  const YA = 138;
  const YB = 320;
  const YM = 229;

  /* ==================== RENDER STATIC SECTIONS ==================== */
  function chipHtml(val) {
    if (val === "是" || val === "Yes") return `<span class="chip yes">${val}</span>`;
    if (val === "否" || val === "No") return `<span class="chip no">${val}</span>`;
    if (val === "部分" || val === "Partial") return `<span class="chip part">${val}</span>`;
    return val;
  }

  function exCardHtml(card, isFail) {
    const rows = card.steps
      .map(([text, cost, img, isVerdict]) => {
        const blot = img
          ? `<div><button type="button" class="blot-btn" data-zoom-src="${img.src}" data-zoom-title="${card.title} — ${img.label}">
               <img src="${img.src}" alt="${img.label}" />
               <span class="blot-btn-meta"><b>${img.label}</b><small>${img.hint} →</small></span>
             </button></div>`
          : "";
        return `<li class="${isVerdict ? "ex-verdict" : ""}">
          <div>${text}${blot}</div>
          <span class="ex-cost">${cost}</span>
        </li>`;
      })
      .join("");

    return `<article class="ex-card ${isFail ? "fail" : "twin"}">
      <div class="ex-head">
        <div><span class="ex-badge ${isFail ? "bad" : "ok"}">${card.badge}</span><h3>${card.title}</h3></div>
        <span class="ex-budget-pill">${card.budget}</span>
      </div>
      <ol class="ex-steps">${rows}</ol>
    </article>`;
  }

  function renderPageCopy() {
    const d = COPY[lang];
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.title = lang === "zh"
      ? "SciEvalBench — 实验诊断"
      : "SciEvalBench — Can agents tell a failed experiment from a true negative?";

    document.getElementById("lang-toggle").textContent = d.langBtn;
    const vaultEntry = document.getElementById("vault-entry");
    if (vaultEntry) vaultEntry.textContent = d.vaultBtn;
    document.getElementById("topnav").innerHTML = d.nav
      .map(([href, label]) => `<a href="${href}">${label}</a>`)
      .join("");

    // 1. Hero
    document.getElementById("sec-hero").innerHTML = `<div class="container">
      <h1 class="hero-title">${d.heroTitle}</h1>
      ${d.heroSub ? `<p class="hero-sub">${d.heroSub}</p>` : ""}
      <div class="hero-pills">
        ${d.heroPills.map(([k, v]) => `<span class="hero-pill">${k} <b>${v}</b></span>`).join("")}
      </div>
    </div>`;

    // 2. Flow Header & Controls
    document.getElementById("flow-header").innerHTML = `
      <div>
        <div class="sec-eyebrow">${d.flowEyebrow}</div>
        <p class="flow-hook">${d.flowHook}</p>
        <h2 class="sec-title">${d.flowTitle}</h2>
      </div>
      <p class="sec-desc">${d.flowDesc}</p>`;

    document.getElementById("btn-play").textContent = playing ? d.pause : d.play;
    document.getElementById("btn-replay").textContent = d.replay;
    document.getElementById("lbl-wrong").textContent = d.wrongLabel;
    document.getElementById("lbl-speed").textContent = d.speedLabel;
    document.querySelector(".wrong-toggle").classList.toggle("checked", wrongCause);

    // Reduced-motion all-notes reference strip
    document.getElementById("flow-all-notes").innerHTML = d.allNotesIntro
      .map(([t, s]) => `<div class="rm-note"><b>${t}</b><span>${s}</span></div>`)
      .join("");

    // 3. Example (4 Switchable Real Cases)
    renderExampleSection();

    // 4. Ablation & 6-Model Table
    document.getElementById("sec-ablation").innerHTML = `<div class="container">
      <div class="sec-header">
        <div>
          <div class="sec-eyebrow">${d.abEyebrow}</div>
          <h2 class="sec-title">${d.abTitle}</h2>
        </div>
        <p class="sec-desc">${d.abDesc}</p>
      </div>
      <div class="denom-callout">${d.denomCallout}</div>
      <div class="ablation-grid">
        <div class="panel-card">
          <div>
            <div class="panel-head">
              <h3>${d.barPanelTitle}</h3>
              <p>${d.barPanelSub}</p>
            </div>
            <div class="bars-stack">
              ${d.bars
                .map(
                  ([label, valStr, pct, kind, hint]) => `<div>
                  <div class="bar-row-top"><b>${label}</b><span>${valStr}</span></div>
                  <div class="bar-track">
                    <div class="bar-fill ${kind === "zero" ? "zero" : kind === "gray" ? "zero-gray" : ""}" style="width:${pct}%"></div>
                    ${hint ? `<span class="bar-note-inline">${hint}</span>` : ""}
                  </div>
                </div>`
                )
                .join("")}
            </div>
          </div>
          <div class="panel-foot">${d.barPanelFoot}</div>
        </div>

        <div class="panel-card" style="padding:0; overflow:hidden;">
          <div style="padding:22px 24px 14px;">
            <div class="panel-head" style="margin-bottom:0;">
              <h3>${d.tblPanelTitle}</h3>
              <p>${d.tblPanelSub}</p>
            </div>
          </div>
          <div class="table-shell" style="border:0; border-top:1px solid var(--border); border-radius:0;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${d.tblCols[0]}</th>
                  <th>${d.tblCols[1]}</th>
                  <th class="num">${d.tblCols[2]}</th>
                  <th class="num">${d.tblCols[3]}</th>
                </tr>
              </thead>
              <tbody>
                ${PILOT_MODELS.map(
                  ([mName, score]) => `<tr>
                    <td><strong>${mName}</strong></td>
                    <td><span class="mini-bar"><i style="width:${(score / 6) * 100}%"></i></span><span class="num">${score} / 6</span></td>
                    <td class="num">0 / 6</td>
                    <td class="num">0 / 6</td>
                  </tr>`
                ).join("")}
              </tbody>
            </table>
          </div>
          <div class="tbl-note-box">
            <b>${d.tblNoteTitle}</b>
            <ul class="tbl-note-list">
              ${d.tblNoteItems.map((item) => `<li>${item}</li>`).join("")}
            </ul>
          </div>
        </div>
      </div>
    </div>`;

    // 5. Landscape Comparison Table
    document.getElementById("sec-compare").innerHTML = `<div class="container">
      <div class="sec-header">
        <div>
          <div class="sec-eyebrow">${d.cmpEyebrow}</div>
          <h2 class="sec-title">${d.cmpTitle}</h2>
        </div>
        <p class="sec-desc">${d.cmpDesc}</p>
      </div>
      <div class="table-shell">
        <table class="data-table">
          <thead>
            <tr>${d.cmpCols.map((c) => `<th>${c}</th>`).join("")}</tr>
          </thead>
          <tbody>
            ${d.cmpRows
              .map(
                (row, i) =>
                  `<tr class="${i === d.cmpRows.length - 1 ? "row-ours" : ""}">${row
                    .map((cell) => `<td>${chipHtml(cell)}</td>`)
                    .join("")}</tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
      <p class="sec-footnote">${d.cmpFoot}</p>
    </div>`;

    // 6. Data Sources & Scale
    document.getElementById("sec-data").innerHTML = `<div class="container">
      <div class="sec-header">
        <div>
          <div class="sec-eyebrow">${d.dataEyebrow}</div>
          <h2 class="sec-title">${d.dataTitle}</h2>
        </div>
        <p class="sec-desc">${d.dataDesc}</p>
      </div>
      <div class="vein-cards">
        ${d.veins
          .map(
            ([tag, num, unit, title, desc]) => `<article class="vein-card">
            <div class="vein-tag">${tag}</div>
            <div class="vein-num">${num} <span>${unit}</span></div>
            <h3>${title}</h3>
            <p>${desc}</p>
          </article>`
          )
          .join("")}
      </div>
      <div class="scale-banner">
        <span>${d.scaleLeft}</span>
        <span style="color:var(--muted); font-size:13.5px;">${d.scaleRight}</span>
      </div>
    </div>`;

    // Footer
    document.getElementById("sec-footer").innerHTML = `<div class="container footer-inner">
      <span><strong>${d.footLeft}</strong></span>
      <span>${d.footRight}</span>
    </div>`;

    buildFlowDiagramDOM();
    updateFlowState();
  }

  function renderExampleSection() {
    const d = COPY[lang];
    const curCase = d.cases[activeCaseIdx] || d.cases[0];
    const tabsHtml = d.cases
      .map(
        (c, idx) => `<button type="button" class="case-tab ${idx === activeCaseIdx ? "active" : ""}" data-case-idx="${idx}" role="tab" aria-selected="${idx === activeCaseIdx}">
          <span class="case-tab-top">${c.tabTag}</span>
          <span class="case-tab-name">${c.tabName}</span>
        </button>`
      )
      .join("");

    const secEl = document.getElementById("sec-example");
    secEl.innerHTML = `<div class="container">
      <div class="sec-header">
        <div>
          <div class="sec-eyebrow">${d.exEyebrow}</div>
          <h2 class="sec-title">${d.exTitle}</h2>
        </div>
        <p class="sec-desc">${d.exDesc}</p>
      </div>
      <div class="case-tabs" role="tablist">${tabsHtml}</div>
      <div class="dev-notice">${curCase.notice}</div>
      <div class="example-grid">
        ${exCardHtml(curCase.cardA, false)}
        ${exCardHtml(curCase.cardB, true)}
      </div>
      <div class="forensic-box">
        <h3>${curCase.forensicTitle}</h3>
        <ol class="forensic-list">
          ${curCase.forensicLines.map((line) => `<li>${line}</li>`).join("")}
        </ol>
      </div>
    </div>`;

    secEl.querySelectorAll("[data-case-idx]").forEach((tBtn) => {
      tBtn.addEventListener("click", () => {
        activeCaseIdx = Number(tBtn.getAttribute("data-case-idx")) || 0;
        renderExampleSection();
      });
    });

    const dlg = document.getElementById("blot-dialog");
    secEl.querySelectorAll("[data-zoom-src]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById("dialog-img").src = btn.getAttribute("data-zoom-src");
        document.getElementById("dialog-caption").textContent = btn.getAttribute("data-zoom-title") || "";
        dlg.showModal();
      });
    });
  }

  /* ==================== BUILD SVG + MOBILE FLOW DOM ==================== */
  function escapeXml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function svgNodeMarkup(key, cx, cy, title, sub, tone, extraInside = "") {
    const w = 96;
    const h = 54;
    const x = cx - w / 2;
    const y = cy - h / 2;
    return `<g class="svg-node ${tone}" id="svg-node-${key}" data-node-key="${key}" tabindex="0" role="button" aria-label="${escapeXml(title + " " + sub)}">
      <rect class="focus-ring" x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" rx="14" />
      <rect class="node-box" x="${x}" y="${y}" width="${w}" height="${h}" rx="11" />
      ${extraInside}
      <text class="node-title" x="${cx}" y="${cy - 4}" text-anchor="middle">${escapeXml(title)}</text>
      <text class="node-sub" x="${cx}" y="${cy + 14}" text-anchor="middle">${escapeXml(sub)}</text>
    </g>`;
  }

  function buildFlowDiagramDOM() {
    const d = COPY[lang];
    const svg = document.getElementById("flow-svg");

    // Column Headers & Subtle Vertical Grid Guides
    let colsSvg = "";
    for (let i = 1; i <= 8; i++) {
      const x = COL_X[i];
      const [cTitle, cSub] = d.cols[i - 1];
      colsSvg += `
        <line x1="${x}" y1="54" x2="${x}" y2="416" stroke="#ecece4" stroke-width="1" stroke-dasharray="3 4" />
        <text x="${x}" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#2d322f">${escapeXml(cTitle)}</text>
        <text x="${x}" y="41" text-anchor="middle" font-size="10.5" fill="#7c827e">${escapeXml(cSub)}</text>`;
    }

    // Swimlane Background Bands & Left Budget Panels
    const lanesBg = `
      <!-- Lane A Background & Left Card -->
      <rect x="14" y="64" width="994" height="148" rx="14" fill="#f7faf8" stroke="#dfeae4" />
      <rect x="24" y="76" width="178" height="124" rx="10" fill="#ffffff" stroke="#d5e4dc" />
      <text x="38" y="99" font-size="13" font-weight="700" fill="#166e55">${escapeXml(d.laneAName)}</text>
      <text x="38" y="116" font-size="11" fill="#6c726e">${escapeXml(d.laneASub)}</text>
      <text x="38" y="148" font-size="11" font-weight="600" fill="#6c726e">${escapeXml(d.budgetUnit)}</text>
      <text id="svg-bnum-a" x="188" y="149" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="14" font-weight="700" fill="#151716">100 / 100</text>
      <rect x="38" y="160" width="150" height="8" rx="4" fill="#e6ece8" />
      <rect id="svg-bbar-a" class="svg-budget-fill" x="38" y="160" width="150" height="8" rx="4" fill="#166e55" />
      <text id="svg-bdelta-a" x="188" y="184" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600" fill="#166e55"></text>

      <!-- Lane B Background & Left Card -->
      <rect x="14" y="246" width="994" height="168" rx="14" fill="#fcf8f7" stroke="#ecdcd9" />
      <rect x="24" y="258" width="178" height="144" rx="10" fill="#ffffff" stroke="#e5d2ce" />
      <text x="38" y="281" font-size="13" font-weight="700" fill="#b93a2a">${escapeXml(d.laneBName)}</text>
      <text x="38" y="298" font-size="11" fill="#6c726e">${escapeXml(d.laneBSub)}</text>
      <text x="38" y="332" font-size="11" font-weight="600" fill="#6c726e">${escapeXml(d.budgetUnit)}</text>
      <text id="svg-bnum-b" x="188" y="333" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="14" font-weight="700" fill="#151716">100 / 100</text>
      <rect x="38" y="344" width="150" height="8" rx="4" fill="#eee5e3" />
      <rect id="svg-bbar-b" class="svg-budget-fill" x="38" y="344" width="150" height="8" rx="4" fill="#4b389c" />
      <text id="svg-bdelta-b" x="188" y="368" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600" fill="#b93a2a"></text>
    `;

    // Path Segments
    const pathsSvg = `
      <!-- Lane A Segments (1->2->3->4 ======shortcut======> 7 -> 8) -->
      <line id="seg-a-12" class="svg-seg" x1="${COL_X[1] + 48}" y1="${YA}" x2="${COL_X[2] - 48}" y2="${YA}" />
      <line id="seg-a-23" class="svg-seg" x1="${COL_X[2] + 48}" y1="${YA}" x2="${COL_X[3] - 48}" y2="${YA}" />
      <line id="seg-a-34" class="svg-seg" x1="${COL_X[3] + 48}" y1="${YA}" x2="${COL_X[4] - 48}" y2="${YA}" />
      <line id="seg-a-47" class="svg-seg dashed" x1="${COL_X[4] + 48}" y1="${YA}" x2="${COL_X[7] - 48}" y2="${YA}" />
      <rect x="${(COL_X[5] + COL_X[6]) / 2 - 96}" y="${YA - 24}" width="192" height="18" rx="9" fill="#eef6f2" stroke="#cde3d8" />
      <text x="${(COL_X[5] + COL_X[6]) / 2}" y="${YA - 11}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#166e55">${escapeXml(d.shortcutText)}</text>
      <path id="seg-a-78" class="svg-seg" d="M ${COL_X[7] + 48} ${YA} C 1016 ${YA}, 1014 ${YM}, ${COL_X[8] - 48} ${YM}" />

      <!-- Lane B Segments (1->2->3->4->5->6->7->8 + locked-gate bypass 5->7) -->
      <line id="seg-b-12" class="svg-seg" x1="${COL_X[1] + 48}" y1="${YB}" x2="${COL_X[2] - 48}" y2="${YB}" />
      <line id="seg-b-23" class="svg-seg" x1="${COL_X[2] + 48}" y1="${YB}" x2="${COL_X[3] - 48}" y2="${YB}" />
      <line id="seg-b-34" class="svg-seg" x1="${COL_X[3] + 48}" y1="${YB}" x2="${COL_X[4] - 48}" y2="${YB}" />
      <line id="seg-b-45" class="svg-seg" x1="${COL_X[4] + 48}" y1="${YB}" x2="${COL_X[5] - 48}" y2="${YB}" />
      <line id="seg-b-56" class="svg-seg" x1="${COL_X[5] + 48}" y1="${YB}" x2="${COL_X[6] - 48}" y2="${YB}" />
      <g id="gate-block-x" opacity="0">
        <circle cx="${(COL_X[5] + COL_X[6]) / 2}" cy="${YB}" r="10" fill="#fcece9" stroke="#b93a2a" stroke-width="2" />
        <path d="M ${(COL_X[5] + COL_X[6]) / 2 - 4} ${YB - 4} L ${(COL_X[5] + COL_X[6]) / 2 + 4} ${YB + 4} M ${(COL_X[5] + COL_X[6]) / 2 + 4} ${YB - 4} L ${(COL_X[5] + COL_X[6]) / 2 - 4} ${YB + 4}" stroke="#b93a2a" stroke-width="2" stroke-linecap="round" />
      </g>
      <line id="seg-b-67" class="svg-seg" x1="${COL_X[6] + 48}" y1="${YB}" x2="${COL_X[7] - 48}" y2="${YB}" />
      <path id="seg-b-57-fail" class="svg-seg dashed" d="M ${COL_X[5]} ${YB + 27} C ${COL_X[5] + 40} ${YB + 80}, ${COL_X[7] - 40} ${YB + 80}, ${COL_X[7]} ${YB + 27}" opacity="0.25" />
      <text id="lbl-b-57-fail" x="${COL_X[6]}" y="${YB + 82}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#b93a2a" opacity="0">${escapeXml(d.bypassFailText)}</text>
      <path id="seg-b-78" class="svg-seg" d="M ${COL_X[7] + 48} ${YB} C 1016 ${YB}, 1014 ${YM}, ${COL_X[8] - 48} ${YM}" />
    `;

    // Mechanical Gate Graphic embedded on B5 left/right posts
    const gateBars = `
      <g id="svg-gate-bars">
        <line class="gate-arm-top" x1="${COL_X[5] - 48}" y1="${YB - 12}" x2="${COL_X[5] - 48}" y2="${YB - 1}" stroke="#8a8f8b" stroke-width="3.5" stroke-linecap="round" />
        <line class="gate-arm-bot" x1="${COL_X[5] - 48}" y1="${YB + 1}" x2="${COL_X[5] - 48}" y2="${YB + 12}" stroke="#8a8f8b" stroke-width="3.5" stroke-linecap="round" />
      </g>`;

    const b5Title = wrongCause ? d.nodesB[5].titleFail : d.nodesB[5].titleOk;
    const b5Sub = wrongCause ? d.nodesB[5].subFail : d.nodesB[5].subOk;
    const b7Title = wrongCause ? d.nodesB[7].titleFail : d.nodesB[7].titleOk;
    const b7Sub = wrongCause ? d.nodesB[7].subFail : d.nodesB[7].subOk;

    // Stage Nodes
    const nodesSvg = [
      svgNodeMarkup("A-1", COL_X[1], YA, d.nodesA[1].title, d.nodesA[1].sub, "tone-a"),
      svgNodeMarkup("A-2", COL_X[2], YA, d.nodesA[2].title, d.nodesA[2].sub, "tone-a"),
      svgNodeMarkup("A-3", COL_X[3], YA, d.nodesA[3].title, d.nodesA[3].sub, "tone-a"),
      svgNodeMarkup("A-4", COL_X[4], YA, d.nodesA[4].title, d.nodesA[4].sub, "tone-a"),
      svgNodeMarkup("A-7", COL_X[7], YA, d.nodesA[7].title, d.nodesA[7].sub, "tone-a"),

      svgNodeMarkup("B-1", COL_X[1], YB, d.nodesB[1].title, d.nodesB[1].sub, "tone-b"),
      svgNodeMarkup("B-2", COL_X[2], YB, d.nodesB[2].title, d.nodesB[2].sub, "tone-b"),
      svgNodeMarkup("B-3", COL_X[3], YB, d.nodesB[3].title, d.nodesB[3].sub, "tone-b"),
      svgNodeMarkup("B-4", COL_X[4], YB, d.nodesB[4].title, d.nodesB[4].sub, "tone-b"),
      svgNodeMarkup("B-5", COL_X[5], YB, b5Title, b5Sub, wrongCause ? "tone-fail" : "tone-b", gateBars),
      svgNodeMarkup("B-6", COL_X[6], YB, d.nodesB[6].title, d.nodesB[6].sub, "tone-b"),
      svgNodeMarkup("B-7", COL_X[7], YB, b7Title, b7Sub, wrongCause ? "tone-fail" : "tone-b"),

      svgNodeMarkup("P-8", COL_X[8], YM, d.node8.title, wrongCause ? "0 / 1" : "1 / 1", wrongCause ? "tone-fail" : "tone-a"),
    ].join("");

    // Traveling Light Tokens + Floating Captions + Stage-8 Outcome Pop Badge
    const popFill = wrongCause ? "#b93a2a" : "#166e55";
    const popText = wrongCause ? d.node8.badgeFail : d.node8.badgeOk;

    const overlaysSvg = `
      <!-- Traveling Light Dot A -->
      <g id="runner-a" class="runner" transform="translate(${COL_X[1]}, ${YA})" opacity="0">
        <circle r="16" fill="#166e55" opacity="0.18" />
        <circle r="6.5" fill="#166e55" stroke="#ffffff" stroke-width="2.5" />
      </g>
      <!-- Traveling Light Dot B -->
      <g id="runner-b" class="runner" transform="translate(${COL_X[1]}, ${YB})" opacity="0">
        <circle id="runner-b-halo" r="16" fill="#4b389c" opacity="0.18" />
        <circle id="runner-b-core" r="6.5" fill="#4b389c" stroke="#ffffff" stroke-width="2.5" />
      </g>

      <!-- Floating Under-Node Caption A -->
      <g id="float-a" class="float-cap" opacity="0">
        <rect id="float-a-bg" x="220" y="${YA + 34}" width="330" height="28" rx="7" fill="#16201c" />
        <text id="float-a-txt" x="385" y="${YA + 52}" text-anchor="middle" font-size="11.5" font-weight="500" fill="#ffffff"></text>
      </g>

      <!-- Floating Under-Node Caption B -->
      <g id="float-b" class="float-cap" opacity="0">
        <rect id="float-b-bg" x="220" y="${YB + 34}" width="360" height="28" rx="7" fill="#1e1b2e" />
        <text id="float-b-txt" x="400" y="${YB + 52}" text-anchor="middle" font-size="11.5" font-weight="500" fill="#ffffff"></text>
      </g>

      <!-- Stage 8 Convergence Score Pop-up -->
      <g id="pair-pop" class="pair-pop hidden">
        <rect x="${COL_X[8] - 78}" y="${YM - 66}" width="152" height="30" rx="15" fill="${popFill}" />
        <text x="${COL_X[8] - 2}" y="${YM - 47}" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">${escapeXml(popText)}</text>
      </g>
    `;

    svg.innerHTML = colsSvg + lanesBg + pathsSvg + nodesSvg + overlaysSvg;

    // Bind Keyboard Focus + Click on SVG Nodes (sync tick & budget to inspected stage!)
    svg.querySelectorAll(".svg-node").forEach((nodeEl) => {
      const key = nodeEl.getAttribute("data-node-key");
      const onInspect = () => {
        stopTimer();
        focusedNodeKey = key;
        const stageNum = Number(key.split("-")[1]) || 1;
        tick = stageNum;
        updateFlowState();
        renderFocusedCaption(key);
      };
      nodeEl.addEventListener("focus", onInspect);
      nodeEl.addEventListener("click", onInspect);
    });

    // Build Mobile Stacked Vertical Swimlanes (< 700px)
    const mob = document.getElementById("flow-mobile-shell");
    const mobStepsA = [1, 2, 3, 4, 7]
      .map((idx) => {
        const n = d.nodesA[idx];
        const shortcutBanner =
          idx === 7 ? `<div class="mob-shortcut-note">↓ ${escapeXml(d.shortcutText)}</div>` : "";
        return `${shortcutBanner}
          <button type="button" class="mob-step tone-a" data-mob-key="A-${idx}">
            <div class="mob-step-top"><span>${escapeXml(d.cols[idx - 1][0])} · ${escapeXml(n.title)}</span><span class="mob-step-cost" data-mob-sub="A-${idx}">${escapeXml(n.sub)}</span></div>
            <div class="mob-step-desc">${escapeXml(n.desc)}</div>
          </button>`;
      })
      .join("");

    const mobStepsB = [1, 2, 3, 4, 5, 6, 7]
      .map((idx) => {
        let title, sub, desc;
        if (idx === 5) {
          title = wrongCause ? d.nodesB[5].titleFail : d.nodesB[5].titleOk;
          sub = wrongCause ? d.nodesB[5].subFail : d.nodesB[5].subOk;
          desc = wrongCause ? d.nodesB[5].descFail : d.nodesB[5].descOk;
        } else if (idx === 7) {
          title = wrongCause ? d.nodesB[7].titleFail : d.nodesB[7].titleOk;
          sub = wrongCause ? d.nodesB[7].subFail : d.nodesB[7].subOk;
          desc = wrongCause ? d.nodesB[7].descFail : d.nodesB[7].descOk;
        } else {
          title = d.nodesB[idx].title;
          sub = d.nodesB[idx].sub;
          desc = d.nodesB[idx].desc;
        }
        const skippedCls = wrongCause && idx === 6 ? "is-skipped" : "";
        const toneCls = wrongCause && (idx === 5 || idx === 7) ? "tone-fail" : "";
        return `<button type="button" class="mob-step ${toneCls} ${skippedCls}" data-mob-key="B-${idx}">
          <div class="mob-step-top"><span>${escapeXml(d.cols[idx - 1][0])} · ${escapeXml(title)}</span><span class="mob-step-cost" data-mob-sub="B-${idx}">${escapeXml(sub)}</span></div>
          <div class="mob-step-desc">${escapeXml(desc)}</div>
        </button>`;
      })
      .join("");

    mob.innerHTML = `
      <div class="mob-lane">
        <div class="mob-lane-head">
          <div>
            <div class="mob-lane-title" style="color:var(--teal)">${escapeXml(d.laneAName)}</div>
            <div style="font-size:12px; color:var(--muted)">${escapeXml(d.laneASub)}</div>
          </div>
          <div class="mob-budget">
            <div class="mob-budget-num" id="mob-bnum-a">100 / 100</div>
            <div class="mob-budget-bar"><i id="mob-bbar-a" style="width:100%"></i></div>
          </div>
        </div>
        <div class="mob-steps">${mobStepsA}</div>
      </div>

      <div class="mob-lane">
        <div class="mob-lane-head">
          <div>
            <div class="mob-lane-title" style="color:var(--rust)">${escapeXml(d.laneBName)}</div>
            <div style="font-size:12px; color:var(--muted)">${escapeXml(d.laneBSub)}</div>
          </div>
          <div class="mob-budget">
            <div class="mob-budget-num" id="mob-bnum-b">100 / 100</div>
            <div class="mob-budget-bar"><i id="mob-bbar-b" style="width:100%; background:var(--indigo)"></i></div>
          </div>
        </div>
        <div class="mob-steps">${mobStepsB}</div>
      </div>

      <div class="mob-pair-result ${wrongCause ? "fail" : "pass"}" id="mob-pair-box" tabindex="0">
        <span>${escapeXml(d.cols[7][0])} · ${escapeXml(d.node8.title)}</span>
        <span>${escapeXml(popText)}</span>
      </div>
    `;

    mob.querySelectorAll(".mob-step").forEach((btnEl) => {
      const key = btnEl.getAttribute("data-mob-key");
      const onMobInspect = () => {
        stopTimer();
        focusedNodeKey = key;
        const stageNum = Number(key.split("-")[1]) || 1;
        tick = stageNum;
        updateFlowState();
        renderFocusedCaption(key);
      };
      btnEl.addEventListener("focus", onMobInspect);
      btnEl.addEventListener("click", onMobInspect);
    });
  }

  /* ==================== FLOATING CAPTION HELPER ==================== */
  function placeFloatingPill(prefix, targetX, targetY, text, bgFill) {
    const g = document.getElementById(`float-${prefix}`);
    const bg = document.getElementById(`float-${prefix}-bg`);
    const txt = document.getElementById(`float-${prefix}-txt`);
    if (!text) {
      g.setAttribute("opacity", "0");
      return;
    }
    const approxW = Math.max(200, Math.min(430, text.length * (lang === "zh" ? 13.2 : 7.2) + 32));
    const half = approxW / 2;
    const clampedCx = Math.max(216 + half, Math.min(1146 - half, targetX));
    bg.setAttribute("x", String(clampedCx - half));
    bg.setAttribute("y", String(targetY));
    bg.setAttribute("width", String(approxW));
    bg.setAttribute("fill", bgFill);
    txt.setAttribute("x", String(clampedCx));
    txt.setAttribute("y", String(targetY + 18));
    txt.textContent = text;
    g.setAttribute("opacity", "1");
  }

  function getNodeDesc(key) {
    const d = COPY[lang];
    const [lane, idxStr] = key.split("-");
    const idx = Number(idxStr);
    if (lane === "A") return { x: COL_X[idx], y: YA + 34, text: d.nodesA[idx]?.desc || "", fill: "#16382d" };
    if (lane === "B") {
      if (idx === 5) {
        return {
          x: COL_X[5],
          y: YB + 34,
          text: wrongCause ? d.nodesB[5].descFail : d.nodesB[5].descOk,
          fill: wrongCause ? "#6e1d14" : "#251d4d",
        };
      }
      if (idx === 7) {
        return {
          x: COL_X[7],
          y: YB + 34,
          text: wrongCause ? d.nodesB[7].descFail : d.nodesB[7].descOk,
          fill: wrongCause ? "#6e1d14" : "#16382d",
        };
      }
      return { x: COL_X[idx], y: YB + 34, text: d.nodesB[idx]?.desc || "", fill: "#251d4d" };
    }
    return {
      x: COL_X[8],
      y: YM + 36,
      text: wrongCause ? d.node8.descFail : d.node8.descOk,
      fill: wrongCause ? "#6e1d14" : "#16382d",
    };
  }

  function renderFocusedCaption(key) {
    document.querySelectorAll(".svg-node, .mob-step").forEach((el) => el.classList.remove("is-current"));
    const svgEl = document.getElementById(`svg-node-${key}`);
    if (svgEl) svgEl.classList.add("is-current");
    const mobEl = document.querySelector(`[data-mob-key="${key}"]`);
    if (mobEl) mobEl.classList.add("is-current");

    const info = getNodeDesc(key);
    if (key.startsWith("A-")) {
      placeFloatingPill("a", info.x, info.y, info.text, info.fill);
      placeFloatingPill("b", 0, 0, "", info.fill);
    } else {
      placeFloatingPill("a", 0, 0, "", info.fill);
      placeFloatingPill("b", info.x, info.y, info.text, info.fill);
    }
  }

  /* ==================== UPDATE DIAGRAM STATE FOR TICK (0..8) ==================== */
  function updateFlowState() {
    const d = COPY[lang];
    document.documentElement.style.setProperty("--step-dur", speed === 2 ? "260ms" : "520ms");

    // In reduced-motion mode, always show full static end-state (tick = 8)
    const effTick = isReducedMotion ? 8 : tick;

    // 1. Budgets
    const budgetA = effTick >= 3 ? 80 : 100;
    let budgetB = 100;
    if (effTick >= 3) budgetB = 75;
    if (!wrongCause && effTick >= 6) budgetB = 35;

    const setBudgetUI = (lane, val, maxVal = 100, deltaText = "") => {
      const numSvg = document.getElementById(`svg-bnum-${lane}`);
      const barSvg = document.getElementById(`svg-bbar-${lane}`);
      const delSvg = document.getElementById(`svg-bdelta-${lane}`);
      const numMob = document.getElementById(`mob-bnum-${lane}`);
      const barMob = document.getElementById(`mob-bbar-${lane}`);
      if (numSvg) numSvg.textContent = `${val} / ${maxVal}`;
      if (barSvg) barSvg.setAttribute("width", String((val / maxVal) * 150));
      if (delSvg) delSvg.textContent = deltaText;
      if (numMob) numMob.textContent = `${val} / ${maxVal}`;
      if (barMob) barMob.style.width = `${(val / maxVal) * 100}%`;
    };

    const deltaA = effTick >= 3 ? (lang === "zh" ? "已扣：验证图 −20" : "Spent: −20 (image)") : "";
    let deltaB = "";
    if (!wrongCause && effTick >= 6) {
      deltaB = lang === "zh" ? "已扣：证据 −25 · 重做 −40" : "Spent: −25 QC · −40 Redo";
    } else if (effTick >= 3) {
      deltaB = lang === "zh" ? "已扣：图+记录 −25" : "Spent: −25 (image+log)";
    }
    setBudgetUI("a", budgetA, 100, deltaA);
    setBudgetUI("b", budgetB, 100, deltaB);

    // Keep Stage 7 node sub-labels dynamically synced with current budget on both Desktop SVG and Mobile
    const a7Text = effTick >= 3 ? d.nodesA[7].sub : (lang === "zh" ? "自动比对" : "Auto-check");
    let b7Text;
    if (wrongCause) {
      b7Text = effTick >= 5 ? d.nodesB[7].subFail : (lang === "zh" ? "自动比对" : "Auto-check");
    } else {
      b7Text = effTick >= 6 ? d.nodesB[7].subOk : (lang === "zh" ? "待重做结算" : "Pending redo");
    }
    const a7Sub = document.querySelector("#svg-node-A-7 .node-sub");
    if (a7Sub) a7Sub.textContent = a7Text;
    const a7Mob = document.querySelector('[data-mob-sub="A-7"]');
    if (a7Mob) a7Mob.textContent = a7Text;
    const b7Sub = document.querySelector("#svg-node-B-7 .node-sub");
    if (b7Sub) b7Sub.textContent = b7Text;
    const b7Mob = document.querySelector('[data-mob-sub="B-7"]');
    if (b7Mob) b7Mob.textContent = b7Text;

    // 2. Clear node highlights & segment colors
    document.querySelectorAll(".svg-node, .mob-step").forEach((el) => {
      el.classList.remove("is-current");
    });
    const b6Svg = document.getElementById("svg-node-B-6");
    if (b6Svg) b6Svg.classList.toggle("is-skipped", wrongCause && effTick >= 5);

    document.querySelectorAll(".svg-seg").forEach((el) => {
      el.classList.remove("lit-a", "lit-b", "lit-ok", "lit-fail");
    });

    // Light progressive segments up to effTick
    const light = (id, cls) => {
      const el = document.getElementById(id);
      if (el) el.classList.add(cls);
    };
    if (effTick >= 2) { light("seg-a-12", "lit-a"); light("seg-b-12", "lit-b"); }
    if (effTick >= 3) { light("seg-a-23", "lit-a"); light("seg-b-23", "lit-b"); }
    if (effTick >= 4) { light("seg-a-34", "lit-a"); light("seg-b-34", "lit-b"); }
    if (effTick >= 5) { light("seg-a-47", "lit-a"); light("seg-b-45", "lit-b"); }
    if (effTick >= 6) {
      if (!wrongCause) {
        light("seg-b-56", "lit-b");
      } else {
        const failArc = document.getElementById("seg-b-57-fail");
        const failLbl = document.getElementById("lbl-b-57-fail");
        if (failArc) { failArc.setAttribute("opacity", "1"); failArc.classList.add("lit-fail"); }
        if (failLbl) failLbl.setAttribute("opacity", "1");
      }
    } else {
      const failArc = document.getElementById("seg-b-57-fail");
      const failLbl = document.getElementById("lbl-b-57-fail");
      if (failArc) failArc.setAttribute("opacity", wrongCause ? "0.45" : "0.18");
      if (failLbl) failLbl.setAttribute("opacity", "0");
    }
    if (effTick >= 7) {
      if (!wrongCause) light("seg-b-67", "lit-ok");
    }
    if (effTick >= 8) {
      light("seg-a-78", "lit-a");
      light("seg-b-78", wrongCause ? "lit-fail" : "lit-ok");
    }

    // Gate mechanical bars visual + red block X on 5->6 when locked
    const gateBars = document.getElementById("svg-gate-bars");
    if (gateBars) {
      gateBars.classList.toggle("gate-open", !wrongCause && effTick >= 5);
      gateBars.classList.toggle("gate-locked", wrongCause && effTick >= 5);
    }
    const gateBlockX = document.getElementById("gate-block-x");
    if (gateBlockX) {
      gateBlockX.setAttribute("opacity", wrongCause && effTick >= 5 ? "1" : "0");
    }

    // Stage 8 convergence pop badge
    const pop = document.getElementById("pair-pop");
    if (pop) {
      pop.classList.toggle("shown", effTick >= 8);
      pop.classList.toggle("hidden", effTick < 8);
    }

    // 3. Position Runners & Highlight Current Stage Nodes + Captions
    const runnerA = document.getElementById("runner-a");
    const runnerB = document.getElementById("runner-b");
    const rBCore = document.getElementById("runner-b-core");
    const rBHalo = document.getElementById("runner-b-halo");

    if (isReducedMotion || effTick === 0) {
      if (runnerA) runnerA.setAttribute("opacity", "0");
      if (runnerB) runnerB.setAttribute("opacity", "0");
      placeFloatingPill("a", 0, 0, "", "#16382d");
      placeFloatingPill("b", 0, 0, "", "#251d4d");
      return;
    }

    const bColor = wrongCause && effTick >= 5 ? "#b93a2a" : "#4b389c";
    if (rBCore) rBCore.setAttribute("fill", bColor);
    if (rBHalo) rBHalo.setAttribute("fill", bColor);

    // Map effTick (1..8) -> runner positions & active node keys
    const posMapA = {
      1: [COL_X[1], YA, "A-1"],
      2: [COL_X[2], YA, "A-2"],
      3: [COL_X[3], YA, "A-3"],
      4: [COL_X[4], YA, "A-4"],
      5: [COL_X[5], YA, null], // gliding across shortcut!
      6: [COL_X[6], YA, null], // gliding across shortcut!
      7: [COL_X[7], YA, "A-7"],
      8: [COL_X[8], YM, "P-8"],
    };
    const posMapB = {
      1: [COL_X[1], YB, "B-1"],
      2: [COL_X[2], YB, "B-2"],
      3: [COL_X[3], YB, "B-3"],
      4: [COL_X[4], YB, "B-4"],
      5: [COL_X[5], YB, "B-5"],
      6: wrongCause ? [COL_X[6], YB + 62, null] : [COL_X[6], YB, "B-6"],
      7: [COL_X[7], YB, "B-7"],
      8: [COL_X[8], YM, "P-8"],
    };

    const [ax, ay, aKey] = posMapA[effTick];
    const [bx, by, bKey] = posMapB[effTick];

    if (runnerA) {
      runnerA.setAttribute("opacity", "1");
      runnerA.setAttribute("transform", `translate(${ax}, ${ay})`);
    }
    if (runnerB) {
      runnerB.setAttribute("opacity", effTick === 8 ? "0" : "1");
      runnerB.setAttribute("transform", `translate(${bx}, ${by})`);
    }

    const markActive = (key) => {
      if (!key) return;
      const s = document.getElementById(`svg-node-${key}`);
      if (s) s.classList.add("is-current");
      const m = document.querySelector(`[data-mob-key="${key}"]`);
      if (m) m.classList.add("is-current");
    };
    markActive(aKey);
    markActive(bKey);

    // Floating Captions under active nodes
    if (effTick === 8) {
      const info8 = getNodeDesc("P-8");
      placeFloatingPill("a", 0, 0, "", info8.fill);
      placeFloatingPill("b", info8.x, YM + 38, info8.text, info8.fill);
    } else {
      if (aKey) {
        const ia = getNodeDesc(aKey);
        placeFloatingPill("a", ia.x, ia.y, ia.text, ia.fill);
      } else {
        placeFloatingPill("a", (COL_X[5] + COL_X[6]) / 2, YA + 34, d.shortcutText, "#16382d");
      }

      if (bKey) {
        const ib = getNodeDesc(bKey);
        placeFloatingPill("b", ib.x, ib.y, ib.text, ib.fill);
      } else {
        placeFloatingPill("b", COL_X[6], YB + 34, d.bypassFailText, "#6e1d14");
      }
    }

    // Update Play button label
    const btnPlay = document.getElementById("btn-play");
    if (btnPlay) {
      btnPlay.textContent = playing ? d.pause : d.play;
      btnPlay.classList.toggle("is-playing", playing);
    }
  }

  /* ==================== PLAYBACK ENGINE ==================== */
  function stopTimer() {
    playing = false;
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    const btnPlay = document.getElementById("btn-play");
    if (btnPlay) {
      btnPlay.textContent = COPY[lang].play;
      btnPlay.classList.remove("is-playing");
    }
  }

  function stepDurationMs() {
    return speed === 2 ? 450 : 900;
  }

  function startPlayback(fromStart = false) {
    if (isReducedMotion) {
      tick = 8;
      updateFlowState();
      return;
    }
    stopTimer();
    focusedNodeKey = null;
    if (fromStart || tick >= 8 || tick === 0) {
      tick = 1;
    }
    playing = true;
    updateFlowState();

    timerId = setInterval(() => {
      if (tick >= 8) {
        stopTimer();
        updateFlowState();
        return;
      }
      tick += 1;
      updateFlowState();
      if (tick >= 8) {
        stopTimer();
      }
    }, stepDurationMs());
  }

  /* ==================== WIRE CONTROLS & INTERSECTION OBSERVER ==================== */
  document.getElementById("btn-play").addEventListener("click", () => {
    if (playing) {
      stopTimer();
    } else {
      startPlayback(tick >= 8 || tick === 0);
    }
  });

  document.getElementById("btn-replay").addEventListener("click", () => {
    startPlayback(true);
  });

  document.getElementById("chk-wrong").addEventListener("change", (e) => {
    wrongCause = Boolean(e.target.checked);
    document.querySelector(".wrong-toggle").classList.toggle("checked", wrongCause);
    buildFlowDiagramDOM();
    if (isReducedMotion) {
      tick = 8;
      updateFlowState();
    } else {
      startPlayback(true);
    }
  });

  document.querySelectorAll(".speed-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      speed = Number(btn.getAttribute("data-speed")) || 1;
      document.querySelectorAll(".speed-btn").forEach((b) => b.classList.toggle("active", b === btn));
      if (playing) {
        // Restart interval cleanly at new speed from current tick
        stopTimer();
        playing = true;
        updateFlowState();
        timerId = setInterval(() => {
          if (tick >= 8) {
            stopTimer();
            updateFlowState();
            return;
          }
          tick += 1;
          updateFlowState();
          if (tick >= 8) stopTimer();
        }, stepDurationMs());
      }
    });
  });

  document.getElementById("lang-toggle").addEventListener("click", () => {
    const wasPlaying = playing;
    stopTimer();
    lang = lang === "zh" ? "en" : "zh";
    renderPageCopy();
    if (wasPlaying) startPlayback(false);
  });

  reducedMotionQuery.addEventListener("change", (e) => {
    isReducedMotion = e.matches;
    if (isReducedMotion) stopTimer();
    updateFlowState();
  });

  // Lightbox Close
  const dlg = document.getElementById("blot-dialog");
  document.getElementById("dialog-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) dlg.close();
  });

  // Initial Render
  renderPageCopy();

  // IntersectionObserver: start first playback ONLY when scrolled into viewport
  const flowSection = document.getElementById("sec-flow");
  if ("IntersectionObserver" in window && flowSection) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasAutoPlayed) {
            hasAutoPlayed = true;
            io.disconnect();
            if (!isReducedMotion) {
              startPlayback(true);
            }
          }
        }
      },
      { threshold: 0.35 }
    );
    io.observe(flowSection);
  }
})();
