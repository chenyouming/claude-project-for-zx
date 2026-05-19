import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // 清空旧数据
  await prisma.bookmark.deleteMany();
  await prisma.userCategory.deleteMany();
  await prisma.postContentTag.deleteMany();
  await prisma.post.deleteMany();
  await prisma.contentTag.deleteMany();
  await prisma.category.deleteMany();
  await prisma.stage.deleteMany();
  await prisma.user.deleteMany();

  // 装修阶段 — 使用简洁图标字符
  const stages = await Promise.all([
    prisma.stage.create({ data: { name: "准备阶段", slug: "preparation", icon: "\u{1F3E0}", sortOrder: 1 } }),
    prisma.stage.create({ data: { name: "水电改造", slug: "electrical", icon: "\u{1F4A1}", sortOrder: 2 } }),
    prisma.stage.create({ data: { name: "泥瓦阶段", slug: "masonry", icon: "\u{1F9F1}", sortOrder: 3 } }),
    prisma.stage.create({ data: { name: "木工阶段", slug: "carpentry", icon: "\u{1FAA8}", sortOrder: 4 } }),
    prisma.stage.create({ data: { name: "油漆阶段", slug: "painting", icon: "\u{1F3A8}", sortOrder: 5 } }),
    prisma.stage.create({ data: { name: "软装入场", slug: "furnishing", icon: "\u{1F6CB}", sortOrder: 6 } }),
  ]);

  // 内容类型标签
  const tags = await Promise.all([
    prisma.contentTag.create({ data: { name: "避坑", slug: "pitfall", color: "#FF4757" } }),
    prisma.contentTag.create({ data: { name: "省钱", slug: "saving", color: "#FF6B35" } }),
    prisma.contentTag.create({ data: { name: "清单", slug: "checklist", color: "#FF8C42" } }),
    prisma.contentTag.create({ data: { name: "干货", slug: "tips", color: "#FF4757" } }),
    prisma.contentTag.create({ data: { name: "材料", slug: "material", color: "#FF6B35" } }),
  ]);

  // 内容分类
  const categories = await Promise.all([
    prisma.category.create({ data: { name: "水电改造", slug: "electrical", icon: "\u{1F4A1}", sortOrder: 1 } }),
    prisma.category.create({ data: { name: "瓷砖地板", slug: "flooring", icon: "\u{1F9F1}", sortOrder: 2 } }),
    prisma.category.create({ data: { name: "油漆墙面", slug: "painting", icon: "\u{1F3A8}", sortOrder: 3 } }),
    prisma.category.create({ data: { name: "全屋定制", slug: "customization", icon: "\u{1F6CB}", sortOrder: 4 } }),
    prisma.category.create({ data: { name: "收房验房", slug: "inspection", icon: "\u{1F50D}", sortOrder: 5 } }),
    prisma.category.create({ data: { name: "软装搭配", slug: "furnishing", icon: "\u{2728}", sortOrder: 6 } }),
    prisma.category.create({ data: { name: "合同预算", slug: "budget", icon: "\u{1F4CB}", sortOrder: 7 } }),
  ]);

  // 6篇示例文章 — 带真实封面图
  const postsData = [
    {
      title: "水电走顶还是走地？对比完这 3 点再也不纠结",
      summary: "工长说走顶好维修，但其实走地对普通家庭来说更划算更耐用…",
      body: "装修到了水电改造这一步，几乎所有业主都会面临一个灵魂拷问：水管走顶还是走地？工长通常推荐走顶，理由是好维修。但走顶真的适合你家吗？\n\n**💰 价格对比**\n走顶比走地多花 40%-60% 的材料费和人工费。以一个普通100㎡户型为例，走地约4000元，走顶约6500元。\n\n**🛡️ 安全性**\n走顶的水管长期暴露在空气中，北方冬天甚至可能冻裂。走地的水管埋在水泥里，寿命更长。\n\n**🔧 维修便利度**\n这是走顶最大的卖点——漏水了掀开吊顶就能修。但PPR水管正常使用寿命50年，在你有生之年大概率根本不需要修。\n\n**✅ 结论**\n普通家庭走地就够了。除非你家有地暖、或者住在老旧小区，否则多花那2500块不如加到开关插座预算上。",
      coverImageUrl: "https://images.unsplash.com/photo-1581092921461-39b5c25bebb3?w=400&h=400&fit=crop",
      categorySlug: "electrical", stageSlug: "electrical", tagSlug: "pitfall"
    },
    {
      title: "装修预算表曝光：我家120平只花了12万",
      summary: "全屋定制报价8万？我跑了5家工厂，最后只花了3万…",
      body: "装修最怕的就是预算失控。我家120平，从开工到入住总共花了12.6万，比朋友家同户型省了近8万。\n\n**💡 省钱第一招：全屋定制找工厂直营**\n品牌店报价8万，我直接找到本地工厂，同样板材只要3.2万。\n\n**💡 省钱第二招：瓷砖去批发市场**\n品牌瓷砖店里200/㎡的同款，批发市场60/㎡拿下。\n\n**总花费：12.6万**",
      coverImageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&h=400&fit=crop",
      categorySlug: "budget", stageSlug: "preparation", tagSlug: "saving"
    },
    {
      title: "收房验房这12项不检查，入住后必后悔",
      summary: "开发商最怕你检查这12个地方，特别是第7条…",
      body: "收房那一刻，很多人只顾着开心，却忘了检查这些关键项目。等入住了再发现问题，维修费分分钟上万。\n\n**1. 墙面空鼓检查**\n拿个小锤子敲墙面，听声音。空鼓面积超过20cm×20cm必须返工。\n\n**2. 地面平整度**\n用2米靠尺检查，误差超过3mm必须整改。\n\n**🚨 最关键的一项：卫生间闭水试验**\n提前一天堵住地漏，放水2-3cm深，24小时后楼下看看有没有渗水。这是开发商最怕你检查的项目。",
      coverImageUrl: "https://images.unsplash.com/photo-1600566753086-5cba76daf55b?w=400&h=400&fit=crop",
      categorySlug: "inspection", stageSlug: "preparation", tagSlug: "checklist"
    },
    {
      title: "谁说美缝一定要找师傅？自己动手省2000",
      summary: "美缝师傅报价3000块，我花80买材料，效果一模一样…",
      body: "瓷砖铺完，美缝师傅来看了一眼，报价3000。我觉得太贵，决定自己来！\n\n**🛠️ 需要准备的材料**\n美缝剂×5支（80元）、胶枪（25元）、阴阳角工具（15元）。\n\n**📝 步骤**\n1.清缝 2.打胶 3.压缝 4.铲胶\n\n**总结：成本不到150，省了2800+。**",
      coverImageUrl: "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?w=400&h=400&fit=crop",
      categorySlug: "flooring", stageSlug: "masonry", tagSlug: "saving"
    },
    {
      title: "乳胶漆颜色怎么选？这5个网红色绝不出错",
      summary: "全屋做了12天功课，最终选了这5个色号…",
      body: "选乳胶漆颜色大概是装修中最让人纠结的事了。\n\n**客厅：奶油白（立邦NN0031-4）**\n最安全的色号，百搭且显空间大。\n\n**主卧：奶咖色（多乐士10YY 73/042）**\n温暖治愈，非常适合睡眠环境。\n\n**📌 刷漆提醒**\n拿到色卡一定要在自家墙上看！店里的灯光和你家的采光完全不一样。",
      coverImageUrl: "https://images.unsplash.com/photo-1562259929-b4e1fd3aef09?w=400&h=400&fit=crop",
      categorySlug: "painting", stageSlug: "painting", tagSlug: "tips"
    },
    {
      title: "装修合同这6个坑，签之前一定要划掉",
      summary: "看不懂合同？这6句话让你至少少花2万冤枉钱…",
      body: "装修合同密密麻麻，普通人根本看不懂。但这6个条款一定要特别留意。\n\n**🔴 坑1：按建筑面积算价格**\n要求改成套内面积。\n\n**🔴 坑2：水电改造按实结算**\n必须约定一口价。\n\n**🔴 坑3：材料清单不写型号**\n必须写清楚具体品牌和型号。\n\n**🔴 坑4：没有工期延期违约金**\n建议100-200元/天。\n\n**🔴 坑5：增项金额上限**\n不超过总价的5%。\n\n**🔴 坑6：售后范围模糊**\n水电5年，墙面2年。",
      coverImageUrl: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=400&h=400&fit=crop",
      categorySlug: "budget", stageSlug: "preparation", tagSlug: "pitfall"
    },
  ];

  for (const p of postsData) {
    const category = categories.find((c) => c.slug === p.categorySlug)!;
    const stage = stages.find((s) => s.slug === p.stageSlug)!;
    const tag = tags.find((t) => t.slug === p.tagSlug)!;

    await prisma.post.create({
      data: {
        title: p.title,
        summary: p.summary,
        body: p.body,
        coverImageUrl: p.coverImageUrl,
        categoryId: category.id,
        stageId: stage.id,
        publishedAt: new Date(),
        viewCount: Math.floor(Math.random() * 10000),
        likeCount: Math.floor(Math.random() * 500),
        bookmarkCount: Math.floor(Math.random() * 100),
        tags: { create: [{ tagId: tag.id }] },
      },
    });
  }

  console.log("Seed complete.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
