// Bilingual copy — professional, written register in both languages. Native, not
// translated; precise, not colloquial; concise, not cliché. Anchored on Hibi's
// advantage, the value created, and the cost. Both languages obey the CANONICAL
// §10 banned-word list (no attribution / ROAS / conversion / 转化 / 结算 / etc.).

export type Lang = "en" | "zh";

export const STR = {
  en: {
    tagline: "unit economics, per customer",
    aud: {
      merchant: "Merchant",
      investor: "Investor",
      creator: "Creator",
    } as Record<string, string>,
    audSub: {
      merchant: "Per-customer profitability",
      investor: "Unit economics & scale",
      creator: "Creator earnings",
    } as Record<string, string>,
    reset: "Reset",
    more: "More controls",
    fewer: "Fewer controls",
    advTitle: "Advanced analysis",
    advSub: "Stress tests, fraud controls, and the competitive-subsidy case.",
    read: {
      waterfall:
        "Left to right: in-store spend, less each cost, leaves the merchant's net.",
      ladder:
        "Each bar is one customer's cumulative profit or loss by that visit — green once recovered.",
      scale:
        "Each bar is Hibi revenue that year; the whisker is the conservative–optimistic range.",
      dist: "The return on $1 across 500 randomised runs. The band is P10–P90; the line is the median.",
      tornado: "The longer the bar, the more that assumption moves the result.",
      viral:
        "Tall bars: first visits during the surge. The low tail: return visits afterwards.",
      fraud:
        "Green: fraud attempts blocked. Pink: attempts that leaked through.",
      comp: "Hibi monthly revenue under each response — hold pricing, or match the subsidy.",
    },

    ctl: {
      groups: {
        biz: { t: "Your business", d: "shop & costs" },
        acq: { t: "Getting customers", d: "new customers & offer" },
        repeat: { t: "Repeat visits", d: "returning customers" },
        pricing: { t: "Pricing", d: "commission & payouts" },
        assume: { t: "Key assumptions", d: "incrementality & funnel" },
        budget: { t: "Budget", d: "monthly cap" },
      },
      group_basics: "Basics",
      group_honest: "Key assumptions",
      group_pricing: "Pricing",
      group_funnel: "Customer acquisition",
      group_cost: "Cost & budget",
      group_scale: "Scaling",
      group_creator: "Creator",
      avgCheck: "Average check",
      avgCheck_h: "Average spend per customer per visit",
      discount: "First-visit offer",
      discount_h:
        "Discount given on the first visit — a menu cost to the merchant",
      newCustomers: "New customers / mo",
      newCustomers_h: "Target new in-store customers this month",
      revisits: "Avg. return visits",
      revisits_h:
        "Average return visits per customer within the pass window — the model's largest assumption",
      incFirst: "Incremental new %",
      incFirst_h: "Share of new visitors who would not have come otherwise",
      incRevisit: "Incremental repeats %",
      incRevisit_h:
        "Share of return visits that are genuinely incremental, excluding customers who would have returned anyway",
      takeFirst: "Commission — first visit",
      takeRevisit: "Commission — return visit",
      pool: "Creator share",
      pool_h: "Creator's share of the commission; Hibi keeps the remainder",
      window: "Pass validity",
      cogs: "Cost of goods (COGS)",
      cogs_h: "Cost of goods as a share of the check",
      fee: "Payout schedule",
      feePer: "Per transaction",
      feeRollup: "Monthly",
      budget: "Cap the monthly budget",
      budgetAmt: "Monthly budget",
      f_creators: "Local creators",
      f_posts: "Posts per creator",
      f_reach: "Reach per post",
      f_claim: "Offer claim rate",
      f_show: "Claim-to-visit rate",
      s_perStreet: "Shops per street",
      s_newStreets: "New streets / yr",
      s_churn: "Annual shop churn",
      s_churn_h: "Share of shops that stop using Hibi each year",
      s_years: "Years projected",
      c_stores: "Shops served",
      c_target: "Monthly income target",
      avgCheck_sub: "typical for the selected industry",
      cogs_sub: "cost as a share of the check",
      newCustomers_sub: "a single store's monthly scale",
      revisits_sub: "within the pass window",
      incFirst_sub: "the genuinely new share",
      incRevisit_sub: "excludes regulars who would return anyway",
      window_sub: "a shorter window counts fewer return visits",
      takeFirst_sub: "higher on the first visit — the costly one to win",
      takeRevisit_sub: "lower on returns, to reward retention",
      pool_sub: "creator's share; Hibi keeps the rest",
      discount_sub: "money you give the customer — out of your pocket",
      fee_sub: "pay per transaction, or roll up monthly",
      f_creators_sub: "creators posting for you",
      f_posts_sub: "posts each creator makes",
      f_reach_sub: "people each post reaches",
      f_claim_sub: "of those reached, who claim the offer",
      f_show_sub: "of those who claim, who actually visit",
      revisits_eff: (eff: string) =>
        `≈ ${eff}× actually land inside the current window`,
      takeFirst_h: "Hibi's commission on the first visit.",
      takeRevisit_h: "Hibi's commission on each return visit.",
      window_h:
        "How long a pass stays valid. A shorter window counts fewer return visits, lowering spend and commission.",
      newCustomers_d:
        "Set it directly, or derive it from the funnel in Key assumptions.",
      funnel_d:
        "These five together produce the monthly new-customer count above.",
      pencil_legend:
        "✎ a soft assumption — a figure to pressure-test, not a measured fact.",
      unit_each: "",
      unit_days: "d",
      unit_shops: "",
      unit_streets: "",
      unit_yrs: "yr",
      unit_times: "×",
      unit_people: "",
    },

    merchant: {
      eyebrow: "your estimate",
      lead: "You pay only when a customer walks in. No visit, no charge.",
      basis: (spend: string, n: string) =>
        `From an estimated ${spend} this month, you'd bring about ${n} new customers.`,
      allInCap: "all-in, per new customer — first visit",
      adv_t: "Advanced — how we stress-test this",
      adv_d:
        "The honest 'only customers we truly brought' view, and fraud controls.",
      spent: "spend",
      gotNew: "new customers",
      bk_one: (per: string) =>
        `${per} all-in per customer — profitable from the first visit.`,
      bk_more: (per: string, b: number) =>
        `${per} all-in per customer. The first visit runs at a loss; from visit ${b} the customer turns profitable.`,
      bk_never:
        "Not profitable as configured — reduce the offer or the commission.",
      ledger_eyebrow: "per-customer profitability",
      ledger_title: "One customer, visit by visit",
      ledger_full: "Full",
      ledger_incr: "Hibi-driven only",
      bk_incr: (b: number | null) =>
        b == null
          ? "Counting only customers Hibi truly brought (the rest would have come anyway), it does not recover within the window."
          : `Counting only customers Hibi truly brought — the rest would have come anyway — the merchant recovers by visit ${b}.`,
      visit: (n: number) => `Visit ${n}`,
      soFar: (v: string) => `${v} cumulative`,
      call_one: "Profitable from the first visit.",
      call_more: (b: number) => `Acquisition cost is recovered by visit ${b}.`,
      call_never: "Not yet profitable — adjust the offer or the commission.",
      month_eyebrow: "monthly cost & return",
      l_spent: "In-store spend",
      l_offer: "Offer cost",
      l_cut: "Hibi commission",
      l_fee: "Payment fees",
      l_cogs: "Cost of goods",
      l_keep: "Merchant net",
      l_lose: "Net loss",
    },

    vs: {
      eyebrow: "same budget, compared",
      title: (cost: string) => `The same ${cost} spent on advertising`,
      hibiName: "Hibi",
      hibiUnit: (n: string) => n,
      hibiCap:
        "Confirmed in-store customers, each tied to the creator who brought them.",
      adName: "Instagram ads",
      adUnit: (lo: string, hi: string) => `approx. ${lo}–${hi}`,
      adCap:
        "Estimated visitors, none identifiable — and you pay whether they arrive or not.",
      inv_eyebrow: "cost per confirmed customer",
      inv_title: "Hibi vs. paid advertising",
      inv_dial: "Ads: click-to-visit rate",
      inv_dial_h:
        "Typically ~3%, up to ~12% at best. Shops this size cannot measure it directly.",
      tag_hibi: "identifiable · no charge if no-show",
      tag_ad: "unidentifiable · spend at risk",
      inv_note: (cost: string) =>
        `At the same ${cost}, paid advertising costs more per confirmed customer and offers no visibility into who, if anyone, arrived. Hibi charges only on a confirmed visit.`,
    },

    groupon: {
      q: "How does this differ from Groupon?",
      bad: "Groupon mandates roughly 50% discounts, takes about half of the remainder, and most customers do not return — per acquired customer, a $2 margin can flip to a $7 loss.",
      good: (first: string, rev: string, days: number) =>
        `Hibi: the merchant sets the offer. Commission is higher on the first visit (${first}) and lower on returns (${rev}); the ${days}-day pass encourages repeat visits.`,
    },

    investor: {
      k_gmv: "In-store spend (GMV)",
      k_gmv_h: "Total customer spend — not Hibi revenue",
      k_hibi: "Hibi revenue / mo",
      k_take: "Blended take rate",
      k_take_h: "Commission across all visits — lands at 10–30%",
      k_creator: "Creator income / mo",
      hero_eyebrow: "the spend Hibi reroutes",
      hero_pre:
        "Food, beauty & fitness shops across the US — spend that today buys reach, not customers.",
      hero_unit: "/yr · US local in-store spend",
      hero_unit_rev: "/yr in Hibi revenue",
      hero_take:
        "Hibi takes a commission only on spend that actually walks in.",
      pen_eyebrow: "what an investor underwrites",
      pen_title: "Hibi revenue by market share",
      pen_lead: (pct: string, hibi: string, pool: string) =>
        `At ${pct} of US storefronts in these categories, Hibi earns ${hibi}/yr — on a ${pool} pool of in-store spend.`,
      pen_dial: "Market penetration",
      pen_dial_sub:
        "share of ~1.2M US shops — drag to test; the figure moves with it",
      build_lead: "Inside that band, one city's 5-year build path:",
      proof_tag: (x: string) =>
        `${x}/yr — one city at full coverage. The de-risked first market the band repeats.`,
      k_gmv_tag: "merchant's revenue — not ours",
      hero_sub:
        "Built from a unit that already works, repeated street by street.",
      k_lead: "The unit beneath it — one shop, one month:",
      kpi_note:
        "In-store spend is the merchant's revenue; Hibi's commission is the green figure. The two do not add up.",
      prize: (shops: string, perStreet: string) =>
        `One main street ≈ ${shops} shops moves ${perStreet}/yr of in-store spend.`,
      scen_hint:
        "Each preset sets three assumptions at once and overrides the panel; the figure above moves with them.",
      moat_eyebrow: "why a competitor cannot copy this",
      moat_title: "The moat is density and data",
      moat_body:
        "A rival can rent a lower price; it cannot rent the creator–merchant network on a single street, nor the record of which post brought which customer. That density compounds block by block. When the discount ends, the shops and the creators remain.",
      moat_a_val: "from zero, every block",
      moat_a_lab: "What a rival must outspend",
      moat_a_sub:
        "a price anyone can match — but it restarts on every new street",
      moat_b_lab: "The street's creators & data",
      moat_b_val: "not for sale",
      moat_b_sub:
        "density compounds block by block; the record of which post moved which customer cannot be bought",
      scen_eyebrow: "sensitivity to assumptions",
      scen_title: "How far the return holds when assumptions move",
      scen_big: (x: string) => `${x} in added sales per $1 the merchant spends`,
      scen_bear: "Conservative",
      scen_base: "Base",
      scen_bull: "Optimistic",
      scen_read: (rev: string, f: string, r: string) =>
        `Current: ${rev} return visits · ${f} incremental new · ${r} of repeats incremental`,
    },

    scale: {
      eyebrow: "one shop proves the unit; the nation is the prize",
      title: "From one street to citywide",
      headline: (yr: number, streets: string, stores: string, hibi: string) =>
        `Year ${yr}: ${streets} streets entered, ${stores} active shops, Hibi revenue ${hibi}/yr`,
      range: (lo: string, hi: string) => `floor ${lo} · target ${hi}`,
      yr: (n: number) => `Yr ${n}`,
      shops: (n: string) => `${n} shops`,
      note: (ramp: number) =>
        `Even with churn removed and new shops counted at only ${ramp}% in year one, the city compounds.`,
    },

    creator: {
      eyebrow: "per post",
      promise:
        "One post keeps earning for 90 days — paid for each customer who actually visits, and it adds up across every shop you work with.",
      cut_eyebrow: "your cut",
      cut_lead:
        "Hibi charges the shop a commission on what your customer actually spends in store. You keep 70% of that commission — on the first visit and every return visit.",
      cut_unit: "per customer, first visit",
      ind_tag: (check: string) => `Figures assume a ${check} average check.`,
      m_eyebrow: "what you take home",
      m_pre: (shops: number) => `Posting for ${shops} shops`,
      m_unit: "earned over 90 days, from this month's posts",
      m_incr: (incr: string) =>
        `≈ ${incr} of that is customers you genuinely brought; the rest would have visited anyway.`,
      stores_lab: "Shops you post for",
      stores_note:
        "Assumes each shop performs like the first; in practice they vary.",
      hero_pre: "Where one shop's share comes from",
      hero_post: "one post · 90 days",
      up: "first visit",
      tail: "return visits (90 days)",
      tail_why:
        "The same customers return within 90 days and you keep earning on each visit — that is why one post pays for two months.",
      seg_total: (x: string) => `= ${x} total`,
      per_cust: (spend: string, take: string) =>
        `Each customer spends ${spend}; your cut is ${take}.`,
      reality_bridge: (amt: string) =>
        `The ${amt} above is the 90-day payout from one month of posts; this is what it takes to bank that much, month after month.`,
      funnel: (reach: string, claim: string, show: string, n: string) =>
        `${reach} reached × ${claim} claim × ${show} visit ≈ ${n} first visits per post.`,
      stores_line: (k: number, monthly: string) =>
        `${k} shops → ${monthly} / month`,
      vir_eyebrow: "if a post pops",
      vir_pre: (mult: number) => `A post reaching ×${mult} on its big day`,
      vir_earn: "over the 60 days that follow",
      vir_sub:
        "Barely above a normal 3-shop month — because your income was never the spike. It's the tail.",
      reality_eyebrow: "reality check",
      reality: (target: string, cust: number) =>
        `To reach ${target}/month, you need roughly ${cust} confirmed in-store customers each month.`,
      reality_sub:
        "These are customers confirmed in-store — not reach, not follows.",
      reality_lever: "The lever is shops served — not chasing more reach.",
      perPost: "per post · per shop",
    },

    wf: {
      eyebrow: "cost structure",
      title: "Where in-store spend goes",
      spent: "Spend",
      cogs: "COGS",
      offer: "Offer",
      cut: "Hibi",
      fees: "Fees",
      keep: "Net",
    },
    flow: {
      eyebrow: "billed as customers arrive",
      title: (d: number) => `Distributed across ${d} days`,
      sub: "No upfront payment. Charges occur only as customers visit, week by week.",
      wk: (n: number) => `W${n}`,
    },
    stress: {
      eyebrow: "stress test",
      title: "500-run Monte Carlo",
      sub: 'Randomising the key assumptions across several hundred runs — the resulting distribution of "$1 returns $X".',
      p10: "P10 (worst)",
      p50: "P50 (median)",
      p90: "P90 (best)",
      tornado: "Sensitivity by variable",
      v_revisits: "Return visits",
      v_incFirst: "Incremental new %",
      v_incRevisit: "Incremental repeats",
      v_takeFirst: "First-visit commission",
    },
    viral: {
      eyebrow: "demand surge scenario",
      title: "A post goes viral",
      sub: (n: number, d: number) =>
        `Reach increases ×${n} on day ${d}. The surge — and the tail that follows.`,
      spike: "Surge multiple",
      caps: "Budget cap enabled",
      first: "first visits",
      revisits: "return visits",
      dayOf: "Surge day",
      day30: "~30 days later",
      turned: (n: string) => `${n} turned away — budget protected`,
      note: "When the budget is exhausted, the cap halts new passes; passes already issued continue to redeem. The majority of value is in the tail.",
    },
    fraud: {
      eyebrow: "fraud & controls",
      title: "Fake redemptions, contained",
      attempts: "Fake attempts / mo",
      caught: "Blocked",
      leaked: "Leaked",
      leak: (cost: string, rate: string) =>
        `${cost} leaks through — ${rate} of spend`,
      saved: (s: string) =>
        `Controls save ${s} versus immediate payout on every scan.`,
      structural:
        "Return-visit fraud is near zero: redeeming a return requires a genuine purchase first. First-visit payouts are held 72 hours for review; return payouts are immediate.",
      rate: "Fraud attempt rate",
      catch: "Review block rate (T+3)",
    },
    comp: {
      eyebrow: "competitive subsidy",
      title: "A rival subsidises to take your shops",
      defect: (pct: string) => `Hold pricing and ${pct} of the network is lost`,
      hold: "Hold pricing",
      match: "Match the subsidy",
      holdSub: "preserve commission, lose some shops",
      matchSub: "retain shops, compress commission",
      burn: (b: string) =>
        `The rival can fund this — about ${b}/month per shop. But the subsidy buys a price, not the street: each new block it enters, it starts the burn from zero.`,
      moat: "When the subsidy ends, the shops and creators remain — the rival rented a price, not the network.",
      gap: "Rival's price advantage",
      loyalty: "Network loyalty",
    },
    offer: {
      eyebrow: "merchant-set",
      title: "First-visit offer",
      readout: (x: string, visit: number | null) =>
        visit === 1
          ? `Offer ${x} — profitable from the first visit.`
          : visit === 2
            ? `Offer ${x} — acquisition cost recovered on the second visit.`
            : visit == null
              ? `Offer ${x} — exceeds what the model can recover.`
              : `Offer ${x} — recovered by visit ${visit}.`,
      zone1: "profitable on visit 1",
      zone2: "recovered by visit 2",
      zone3: "longer payback",
      live: (cost: string) => `≈ ${cost} all-in to win this customer`,
      bounds: (a: string, b: string) =>
        `Up to ${a}, you profit on visit 1; up to ${b}, you recover by visit 2.`,
      sweet: (a: string, b: string) =>
        `Up to ${a}: profitable on the first visit. Up to ${b}: recovered by the second.`,
      sweetFree: (n: number) =>
        `Even a free first visit only recovers by visit ${n} — review the commission or return rate.`,
    },
    budgetWarn: (n: string) =>
      `Budget exhausted — no new offers issued. ${n} new customers maximum.`,
    canon:
      "All figures are estimates and adjustable. Note: in-store spend is the merchant's revenue; Hibi's commission is a separate line — the two are not additive.",
  },

  zh: {
    tagline: "单客经济测算",
    aud: { merchant: "商家", investor: "投资人", creator: "创作者" } as Record<
      string,
      string
    >,
    audSub: {
      merchant: "单客盈亏",
      investor: "单位经济与规模化",
      creator: "创作者收入",
    } as Record<string, string>,
    reset: "重置",
    more: "更多参数",
    fewer: "收起参数",
    advTitle: "进阶分析",
    advSub: "压力测试、风控，以及竞争补贴情景。",
    read: {
      waterfall: "从左到右：到店消费依次扣除各项成本，剩余为商家净收益。",
      ladder: "每根 = 一位客户到该次的累计盈亏；转绿即表示已回本。",
      scale: "每根 = 当年 Hibi 收入；细线为保守—乐观区间。",
      dist: "对假设随机抖动 500 次后，每 $1 投入的回报分布。色带为 P10–P90，竖线为中位数。",
      tornado: "条形越长，该假设对结果的影响越大。",
      viral: "高柱 = 爆发当日的首次到店；后续矮柱 = 之后的复访。",
      fraud: "绿色 = 已拦截的刷单；粉色 = 漏过的部分。",
      comp: "两种应对下的 Hibi 月度收入对比 —— 维持定价，或跟进补贴。",
    },

    ctl: {
      groups: {
        biz: { t: "门店基本", d: "门店与成本" },
        acq: { t: "获客", d: "新客与优惠" },
        repeat: { t: "复购", d: "老客回头" },
        pricing: { t: "定价分成", d: "佣金与到账" },
        assume: { t: "关键假设", d: "增量与漏斗" },
        budget: { t: "预算", d: "每月上限" },
      },
      group_basics: "基本参数",
      group_honest: "关键假设",
      group_pricing: "定价",
      group_funnel: "获客来源",
      group_cost: "成本与预算",
      group_scale: "规模化",
      group_creator: "创作者",
      avgCheck: "客单价",
      avgCheck_h: "单位客户每次到店的平均消费",
      discount: "首单优惠",
      discount_h: "首次到店给予的优惠，构成商家的菜单成本",
      newCustomers: "月新增客户",
      newCustomers_h: "本月目标新增到店客户数",
      revisits: "平均复访次数",
      revisits_h: "有效期内单位客户的平均复访次数 —— 模型最大的假设",
      incFirst: "增量新客占比",
      incFirst_h: "新增到店中，本不会到店的客户比例",
      incRevisit: "复访增量占比",
      incRevisit_h: "复访中真正属于增量的比例，剔除本就会回访的客户",
      takeFirst: "首单佣金率",
      takeRevisit: "复访佣金率",
      pool: "创作者分成",
      pool_h: "佣金中创作者所得比例，其余归 Hibi",
      window: "通行证有效期",
      cogs: "成本占比 (COGS)",
      cogs_h: "商品成本占客单价的比例",
      fee: "到账方式",
      feePer: "逐笔到账",
      feeRollup: "月度汇总",
      budget: "设置月度预算上限",
      budgetAmt: "月度预算",
      f_creators: "本地创作者数",
      f_posts: "每位发文数",
      f_reach: "单篇触达",
      f_claim: "优惠领取率",
      f_show: "领取到店率",
      s_perStreet: "每街区店铺数",
      s_newStreets: "每年新增街区",
      s_churn: "店铺年流失率",
      s_churn_h: "每年停止使用 Hibi 的店铺占比",
      s_years: "测算年数",
      c_stores: "服务店铺数",
      c_target: "月收入目标",
      avgCheck_sub: "该行业的典型水平",
      cogs_sub: "成本占客单价的比例",
      newCustomers_sub: "单店每月的量级",
      revisits_sub: "在通行证有效期内",
      incFirst_sub: "其中真正新增的比例",
      incRevisit_sub: "已剔除本就会回头的老客",
      window_sub: "窗口越短，纳入的复访越少",
      takeFirst_sub: "首次较高 —— 获客成本最高的一次",
      takeRevisit_sub: "复访较低，鼓励留存",
      pool_sub: "创作者所得；其余归 Hibi",
      discount_sub: "让给客人的钱 —— 从你这出",
      fee_sub: "逐笔到账，或按月汇总",
      f_creators_sub: "为你发布内容的创作者",
      f_posts_sub: "每位创作者发布的篇数",
      f_reach_sub: "每篇内容触达的人数",
      f_claim_sub: "触达者中领取优惠的比例",
      f_show_sub: "领取者中真正到店的比例",
      revisits_eff: (eff: string) => `当前窗口内实际计入约 ${eff} 次`,
      takeFirst_h: "Hibi 对首次到店收取的佣金。",
      takeRevisit_h: "Hibi 对每次复访收取的佣金。",
      window_h:
        "通行证的有效时长。窗口越短，纳入的复访次数越少，到店消费与佣金随之下降。",
      newCustomers_d: "可直接设定，或由「关键假设」中的漏斗推算。",
      funnel_d: "这五项共同产生上方的月新增客户数。",
      pencil_legend: "✎ 软性假设 —— 需反复验证的数字，而非已测得的事实。",
      unit_each: "",
      unit_days: "天",
      unit_shops: "家",
      unit_streets: "条",
      unit_yrs: "年",
      unit_times: "次",
      unit_people: "位",
    },

    merchant: {
      eyebrow: "你的预估",
      lead: "客户到店才计费；无到店，不计费。",
      basis: (spend: string, n: string) =>
        `以本月预估 ${spend} 投入，约带来 ${n} 位新增客户。`,
      allInCap: "单客获取成本 · 首次到店",
      adv_t: "进阶 —— 我们如何压力测试",
      adv_d: "只算我们真正带来的客户的口径，以及防滥用机制。",
      spent: "投入",
      gotNew: "位新增客户",
      bk_one: (per: string) => `单客全程成本 ${per}，首次到店即为正收益。`,
      bk_more: (per: string, b: number) =>
        `单客全程成本 ${per}；首次到店为净投入，自第 ${b} 次到店起转为盈利。`,
      bk_never: "当前参数下无法回本 —— 建议下调优惠或佣金率。",
      ledger_eyebrow: "单客盈亏",
      ledger_title: "单客分次到店的成本与收益",
      ledger_full: "全额",
      ledger_incr: "仅 Hibi 带来的",
      bk_incr: (b: number | null) =>
        b == null
          ? "若只算 Hibi 真正带来的客人（其余本就会到店），窗口内尚未回本。"
          : `若只算 Hibi 真正带来的客人 —— 其余本就会到店 —— 商家在第 ${b} 次到店回本。`,
      visit: (n: number) => `第 ${n} 次`,
      soFar: (v: string) => `累计 ${v}`,
      call_one: "首次到店即为正收益。",
      call_more: (b: number) => `第 ${b} 次到店时收回获客成本。`,
      call_never: "尚未回本 —— 请调整优惠或佣金率。",
      month_eyebrow: "本月成本与收益",
      l_spent: "到店消费",
      l_offer: "优惠成本",
      l_cut: "Hibi 佣金",
      l_fee: "支付手续费",
      l_cogs: "商品成本",
      l_keep: "商家净收益",
      l_lose: "净亏损",
    },

    vs: {
      eyebrow: "同等预算对比",
      title: (cost: string) => `同样的 ${cost} 投放广告`,
      hibiName: "Hibi",
      hibiUnit: (n: string) => `${n} 位`,
      hibiCap: "确定到店的客户，每位都对应带来 TA 的创作者。",
      adName: "Instagram 广告",
      adUnit: (lo: string, hi: string) => `约 ${lo}–${hi} 位`,
      adCap: "预估到店人数，无法识别具体客户；无论是否到店，费用照付。",
      inv_eyebrow: "每位确定到店客户的成本",
      inv_title: "Hibi 与付费广告对比",
      inv_dial: "广告：点击到店率",
      inv_dial_h: "通常约 3%，最优约 12%；该规模的店铺无法直接测量",
      tag_hibi: "客户可识别 · 无到店不计费",
      tag_ad: "客户不可识别 · 投放费用存在风险",
      inv_note: (cost: string) =>
        `同样投入 ${cost}，付费广告的单位获客成本更高，且无从得知到店客户的身份，甚至是否有客户到店。Hibi 仅在确认到店时计费。`,
    },

    groupon: {
      q: "与 Groupon 的模式有何不同？",
      bad: "Groupon 要求约五折，并抽取剩余金额的约一半，且多数客户不再回访 —— 单个客户算下来，$2 的毛利可能反成 $7 的亏损。",
      good: (first: string, rev: string, days: number) =>
        `Hibi：优惠由商家自定。首次佣金较高（${first}）、复访逐次降低（${rev}）；${days} 天通行证促成复访。`,
    },

    investor: {
      k_gmv: "到店消费总额 (GMV)",
      k_gmv_h: "客户消费总额 —— 并非 Hibi 收入",
      k_hibi: "Hibi 月度收入",
      k_take: "综合佣金率",
      k_take_h: "各次到店的加权佣金率，落在 10–30%",
      k_creator: "创作者月度收入",
      hero_eyebrow: "Hibi 重新导向的消费池",
      hero_pre:
        "美国的餐饮、美业、健身门店 —— 这些钱如今买的是曝光，而非到店客户。",
      hero_unit: "/年 · 美国本地到店消费",
      hero_unit_rev: "/年 Hibi 收入",
      hero_take: "Hibi 仅就真正到店的消费收取佣金。",
      pen_eyebrow: "投资人真正下注的数字",
      pen_title: "按市场份额看 Hibi 收入",
      pen_lead: (pct: string, hibi: string, pool: string) =>
        `覆盖这些品类中 ${pct} 的美国门店时，Hibi 年收入 ${hibi}，对应 ${pool} 的到店消费池。`,
      pen_dial: "市场渗透率",
      pen_dial_sub: "约 120 万家美国门店的覆盖比例 —— 可拖动验证，数字随之变化",
      build_lead: "区间之内，单座城市 5 年的建设路径：",
      proof_tag: (x: string) =>
        `${x}/年 —— 单座城市全覆盖。区间所复制的、已验证的首个市场。`,
      k_gmv_tag: "商家营业额 —— 非 Hibi 收入",
      hero_sub: "由一个已经跑通的单元出发，逐街复制。",
      k_lead: "支撑它的单元 —— 单店、单月：",
      kpi_note: "到店消费是商家营业额，Hibi 佣金为绿色数字，二者不可相加。",
      prize: (shops: string, perStreet: string) =>
        `一条主街约 ${shops} 家店，每年承载 ${perStreet} 的到店消费。`,
      scen_hint: "每个预设会同时设定三项假设并覆盖面板；上方数字随之变化。",
      moat_eyebrow: "为何竞争方无法复制",
      moat_title: "护城河在于密度与数据",
      moat_body:
        "竞争方可以复制更低的价格，却无法复制同一条街上的创作者—商户网络，也无法复制每篇内容对应哪位客户的记录。这种密度逐街累积。补贴结束后，商户与创作者依然在网内。",
      moat_a_val: "每个街区，从零开始",
      moat_a_lab: "竞争方必须持续多花的补贴",
      moat_a_sub: "价格谁都能跟 —— 但每进入一条新街，都要从零烧起",
      moat_b_lab: "这条街的创作者与数据",
      moat_b_val: "买不到",
      moat_b_sub: "密度逐街累积；每篇内容对应哪位客户的记录，无从购买",
      scen_eyebrow: "关键假设敏感性",
      scen_title: "假设变动时，回报的稳健区间",
      scen_big: (x: string) => `商家每投入 $1，带回 ${x} 增量营业额`,
      scen_bear: "保守",
      scen_base: "中性",
      scen_bull: "乐观",
      scen_read: (rev: string, f: string, r: string) =>
        `当前：平均复访 ${rev} 次 · ${f} 为增量新客 · 复访中 ${r} 为增量`,
    },

    scale: {
      eyebrow: "单店验证单元，全国才是答案",
      title: "由街区到全市的规模化",
      headline: (yr: number, streets: string, stores: string, hibi: string) =>
        `第 ${yr} 年：进入 ${streets} 个街区、${stores} 家活跃店铺，Hibi 年收入 ${hibi}`,
      range: (lo: string, hi: string) => `下限 ${lo} · 目标 ${hi}`,
      yr: (n: number) => `第 ${n} 年`,
      shops: (n: string) => `${n} 店`,
      note: (ramp: number) =>
        `即便已扣除流失、新店首年仅按 ${ramp}% 计，全市仍在累积。`,
    },

    creator: {
      eyebrow: "单篇内容",
      promise:
        "一篇内容，收益持续 90 天；按真正到店的客户计酬，并随合作的每一家店累加。",
      cut_eyebrow: "你的分成",
      cut_lead:
        "Hibi 向店家按客户在店真实消费收取佣金，你拿走其中 70% —— 首单如此，之后每次复访同样如此。",
      cut_unit: "每位客户 · 首单",
      ind_tag: (check: string) => `数字以客均 ${check} 计。`,
      m_eyebrow: "你的月收入",
      m_pre: (shops: number) => `为 ${shops} 家店发布内容`,
      m_unit: "本月内容在其后 90 天内的累计进账",
      m_incr: (incr: string) =>
        `其中约 ${incr} 是你真正带来的客户，其余本就会到店。`,
      stores_lab: "你为之发布内容的店铺",
      stores_note: "此处假设每家店表现与首店相同，实际会有差异。",
      hero_pre: "单店那一份收入从何而来",
      hero_post: "一篇内容 · 90 天",
      up: "首单收入",
      tail: "复访（90 天）",
      tail_why:
        "同一批客人在 90 天内回头，每次复访你都继续分成 —— 这就是发一次、收两个多月的原因。",
      seg_total: (x: string) => `= 共 ${x}`,
      per_cust: (spend: string, take: string) =>
        `客人每花 ${spend}，你分到 ${take}。`,
      reality_bridge: (amt: string) =>
        `上面的 ${amt} 是一个月内容在 90 天里的累计；这里说的是要月月都拿到这个数。`,
      funnel: (reach: string, claim: string, show: string, n: string) =>
        `触达 ${reach} × ${claim} 领取 × ${show} 到店 ≈ 每篇内容 ${n} 位首访。`,
      stores_line: (k: number, monthly: string) =>
        `服务 ${k} 家店 → 月收入 ${monthly}`,
      vir_eyebrow: "万一爆了",
      vir_pre: (mult: number) => `一篇内容在爆发当日触达 ×${mult}`,
      vir_earn: "其后 60 天的累计进账",
      vir_sub:
        "只比一个普通的 3 店月份略高 —— 因为你的收入从来不靠那一下爆发，而靠长尾。",
      reality_eyebrow: "现实校验",
      reality: (target: string, cust: number) =>
        `若月收入目标为 ${target}，每月需带来约 ${cust} 位确定到店的客户。`,
      reality_sub: "这里指确认到店的客户，而非曝光或粉丝。",
      reality_lever: "提升的杠杆是多接几家店，而不是一味追求更多曝光。",
      perPost: "单篇 · 单店",
    },

    wf: {
      eyebrow: "成本结构",
      title: "到店消费的去向",
      spent: "消费",
      cogs: "成本",
      offer: "优惠",
      cut: "Hibi",
      fees: "手续费",
      keep: "净收益",
    },
    flow: {
      eyebrow: "按到店逐次计费",
      title: (d: number) => `分布于 ${d} 天`,
      sub: "无预付。仅在客户实际到店时计费，逐周发生。",
      wk: (n: number) => `第${n}周`,
    },
    stress: {
      eyebrow: "压力测试",
      title: "蒙特卡洛（500 次）",
      sub: "对关键假设进行数百次随机抖动，得到「每 $1 带回 $X」的分布。",
      p10: "P10（最差）",
      p50: "P50（中位）",
      p90: "P90（最优）",
      tornado: "各变量敏感性",
      v_revisits: "复访次数",
      v_incFirst: "增量新客占比",
      v_incRevisit: "复访增量",
      v_takeFirst: "首单佣金率",
    },
    viral: {
      eyebrow: "突发流量情景",
      title: "单篇内容引发爆发",
      sub: (n: number, d: number) =>
        `第 ${d} 天触达提升 ×${n}。以下为流量激增及其长尾。`,
      spike: "爆发倍数",
      caps: "启用预算上限",
      first: "首次到店",
      revisits: "复访",
      dayOf: "爆发当日",
      day30: "约 30 天后",
      turned: (n: string) => `${n} 位未予承接 —— 预算受保护`,
      note: "预算耗尽后，上限将停止发放新通行证；已发放的通行证仍正常兑付。价值主要集中于长尾。",
    },
    fraud: {
      eyebrow: "刷单风险与风控",
      title: "虚假核销的控制",
      attempts: "月度刷单尝试",
      caught: "已拦截",
      leaked: "漏过",
      leak: (cost: string, rate: string) => `漏过 ${cost} —— 占支出 ${rate}`,
      saved: (s: string) => `相较逐笔即时支付，风控减少损失 ${s}。`,
      structural:
        "复访刷单趋近于零：兑付复访须先发生真实消费。首单到账设 72 小时复审，复访即时到账。",
      rate: "刷单尝试率",
      catch: "复审拦截率（T+3）",
    },
    comp: {
      eyebrow: "竞争补贴情景",
      title: "竞争方以补贴争夺商户",
      defect: (pct: string) => `若维持定价，${pct} 的网络将流失`,
      hold: "维持定价",
      match: "跟进补贴",
      holdSub: "保留佣金，流失部分商户",
      matchSub: "留住商户，佣金被压缩",
      burn: (b: string) =>
        `竞争方烧得起这笔钱 —— 每店每月约 ${b}。但补贴买到的是价格，不是这条街：每进入一个新街区，都要从零烧起。`,
      moat: "补贴一旦停止，商户与创作者仍在 —— 竞争方租来的是价格，而非网络。",
      gap: "竞争方价格优势",
      loyalty: "网络忠诚度",
    },
    offer: {
      eyebrow: "由商家设定",
      title: "首单优惠",
      readout: (x: string, visit: number | null) =>
        visit === 1
          ? `优惠 ${x} —— 首次到店即为正收益。`
          : visit === 2
            ? `优惠 ${x} —— 第二次到店收回获客成本。`
            : visit == null
              ? `优惠 ${x} —— 超出模型可回收范围。`
              : `优惠 ${x} —— 第 ${visit} 次到店回本。`,
      zone1: "首次即盈利",
      zone2: "次访回本",
      zone3: "回本延后",
      live: (cost: string) => `≈ 获取这位客户约 ${cost}`,
      bounds: (a: string, b: string) =>
        `优惠 ≤ ${a}：首次即盈利；≤ ${b}：次访回本。`,
      sweet: (a: string, b: string) =>
        `优惠 ≤ ${a}：首次即盈利；≤ ${b}：次访回本。`,
      sweetFree: (n: number) =>
        `即使首次免费，亦需第 ${n} 次到店方可回本 —— 请检查佣金率或复访率。`,
    },
    budgetWarn: (n: string) =>
      `预算已耗尽 —— 暂停发放新优惠。本月最多 ${n} 位新增客户。`,
    canon:
      "全部数据为估算值，可自由调整。提示：客户消费为商家营业额，Hibi 佣金为另一项，二者不可相加。",
  },
} as const;

export type Dict = (typeof STR)["en"];
