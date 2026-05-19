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
    {
      title: "全屋定制怎么选板材？颗粒板vs多层板vs生态板",
      summary: "跑了8家全屋定制工厂，终于搞懂了板材的内幕，看完省2万…",
      body: "全屋定制最让人头疼的就是板材选择。销售说的颗粒板、多层板、生态板到底有什么区别？\n\n**颗粒板（刨花板）**\n品牌定制最爱用。优点是便宜、稳定性好。缺点是防潮性差。\n\n**多层实木板**\n比颗粒板贵30%-50%。优点是防潮好、承重力强。缺点是容易变形。\n\n**生态板**\n俗称免漆板，中间是实木条拼接。优点是环保、美观。缺点是价格高。\n\n**✅ 选购建议**\n柜体用多层实木板，柜门用颗粒板（防止变形），预算充足选生态板。",
      coverImageUrl: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=400&h=400&fit=crop",
      categorySlug: "customization", stageSlug: "carpentry", tagSlug: "material"
    },
    {
      title: "卫生间防水做不好，楼下邻居天天找你麻烦",
      summary: "防水工程就这几步，但90%的装修公司做不到位…",
      body: "卫生间防水是装修中最不能省的一步。一旦漏水，不仅要砸掉重装，还要赔楼下的损失。\n\n**正确的防水流程**\n1. 清理基层，堵漏王处理管根\n2. 墙刚地柔（墙面用刚性防水，地面用柔性防水）\n3. 淋浴区刷到1.8米高\n4. 48小时闭水试验\n\n**⚠️ 最容易偷工减料的地方**\n很多工人只刷一遍防水涂料，但规范是刷2-3遍，每遍厚度1.2-1.5mm。",
      coverImageUrl: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400&h=400&fit=crop",
      categorySlug: "flooring", stageSlug: "masonry", tagSlug: "pitfall"
    },
    {
      title: "开关插座布局清单：我家87个点位一个都不浪费",
      summary: "全屋开关插座布置都在这张表里了，照着买不会错…",
      body: "开关插座布局一旦埋墙，后期想加都加不了。这份清单是我装了三套房总结的。\n\n**玄关（2个）**\n烘鞋器插座×1、一键关灯开关×1\n\n**客厅（12个）**\n电视墙5个（电视+机顶盒+路由器+预留2个）、沙发两侧各2个\n\n**厨房（15个）**\n台面上方至少6个五孔带开关、抽油烟机+燃气灶+洗碗机+净水器各1个\n\n**卧室（10个/间）**\n床头两侧各2个、床尾2个、空调1个、网线1个\n\n**卫生间（6个）**\n智能马桶+电热毛巾架+吹风机+洗衣机+浴室镜前灯+排气扇",
      coverImageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=400&fit=crop",
      categorySlug: "electrical", stageSlug: "electrical", tagSlug: "checklist"
    },
    {
      title: "瓷砖怎么选不踩坑？看这5点就够了",
      summary: "建材市场逛一圈就晕了？记住这5个数，老板以为你是同行…",
      body: "选瓷砖真的不需要懂那么多专业名词，记住这5个关键点就够了。\n\n**1. 看吸水率**\n地砖≤0.5%，墙砖≤10%。吸水率越低越密实。\n\n**2. 看平整度**\n两块砖面对面贴，缝隙越小越平。\n\n**3. 看防滑**\n卫生间地砖防滑系数≥R10。\n\n**4. 看产地**\n广东砖整体品质最好。问清楚是哪条窑出的。\n\n**5. 看批次**\n一次性买够，不同批次有色差。\n\n**💰 省钱提醒**\n品牌展厅的砖和批发市场的可能是同一窑出来的，价格差3-5倍。",
      coverImageUrl: "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?w=400&h=400&fit=crop",
      categorySlug: "flooring", stageSlug: "masonry", tagSlug: "tips"
    },
    {
      title: "装修完才后悔的8件事，看完少走弯路",
      summary: "住了3个月后总结的血泪教训，每一个都是真金白银换来的…",
      body: "入住之后才发现这些问题，但为时已晚。分享出来希望帮到你。\n\n**😫 后悔1：厨房插座不够用**\n当初只留了4个，结果微波炉、电饭煲、空气炸锅、烧水壶一插就满。台面上至少要6个。\n\n**😫 后悔2：没做干湿分离**\n洗完澡整个卫生间都是水汽，马桶纸上全是水雾。\n\n**😫 后悔3：选了深色地板**\n深色地板特别显灰，一天不拖就像踩了泥沙。浅色才是懒人福音。\n\n**😫 后悔4：衣柜没有做到顶**\n柜顶积灰还要爬梯子擦。\n\n**😫 后悔5-8**\n开放式厨房炒菜全家都是油烟味、选了台上盆台面永远有水渍、没装回水管放热水要等1分钟、客厅装了水晶灯擦灰擦到怀疑人生。",
      coverImageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&h=400&fit=crop",
      categorySlug: "furnishing", stageSlug: "furnishing", tagSlug: "pitfall"
    },
    {
      title: "装修流程全攻略：15个步骤完整时间表",
      summary: "第一次装修不用慌，照着这个顺序来，每一步该做什么都写清楚了…",
      body: "装修最怕的就是不知道该做什么、下一步是什么。\n\n**第1步：量房设计（1-2周）**\n确定方案和预算。\n\n**第2步：主体拆改（3-5天）**\n砸墙、砌墙、铲墙皮。\n\n**第3步：水电改造（5-7天）**\n开槽布管、穿线、打压测试。\n\n**第4步：防水（2-3天）**\n卫生间厨房阳台防水+闭水试验。\n\n**第5步：贴砖（7-10天）**\n客厅厨房卫生间依次铺贴。\n\n**第6步：木工吊顶（5-7天）**\n第7步：油漆墙面（7-10天）\n第8步：安装阶段（7-10天）\n第9步：软装入场（3-5天）\n\n总工期：2-3个月。",
      coverImageUrl: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=400&h=400&fit=crop",
      categorySlug: "customization", stageSlug: "preparation", tagSlug: "checklist"
    },
    {
      title: "装修污染严重？这4个除甲醛方法只有2个有用",
      summary: "花三千块买的除甲醛产品，实测数据告诉你哪些是智商税…",
      body: "刚装完修，最关心的就是甲醛问题。我买了甲醛检测仪，挨个测了一遍。\n\n**✅ 有效：通风**\n唯一的王道。开窗通风比任何产品都管用。夏天甲醛释放快，通风3个月基本达标。\n\n**✅ 有效：工业风扇对着窗户吹**\n加速空气流通，效率提升3倍。\n\n**❌ 无效：活性炭包**\n理论上能吸附甲醛，但实测效果可以忽略不计。\n\n**❌ 无效：绿植**\n一盆绿萝24小时吸收的甲醛量还不如一次深呼吸吐出来的多。\n\n**❌ 无效但贵：光触媒喷剂**\n在实验室条件下有效，但在家里几乎没用。",
      coverImageUrl: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&h=400&fit=crop",
      categorySlug: "painting", stageSlug: "painting", tagSlug: "pitfall"
    },
    {
      title: "收房验房清单：照着这25条逐项检查",
      summary: "开放商最怕你拿这张清单去收房，特别是第11条…",
      body: "收房那一天，带上这份清单，一项一项检查。\n\n**📋 进门先查**\n1. 入户门开关顺畅、无异响\n2. 门框灌浆饱满\n3. 猫眼清晰\n\n**📋 水电**\n4. 每个插座通电（带个充电器）\n5. 每个开关正常\n6. 强弱电箱完好\n7. 水表电表归零\n\n**📋 墙地面**\n8. 墙面无裂缝空鼓（重点查梁和墙交接处）\n9. 地面平整度≤3mm\n10. 阴阳角垂直\n\n**🔴 11. 卫生间闭水试验（最重要！）**",
      coverImageUrl: "https://images.unsplash.com/photo-1600566753086-5cba76daf55b?w=400&h=400&fit=crop",
      categorySlug: "inspection", stageSlug: "preparation", tagSlug: "checklist"
    },
    {
      title: "5万块搞定80平全屋软装，附购买清单",
      summary: "家具家电窗帘灯具全部配齐，朋友来看还以为花了15万…",
      body: "硬装结束，软装才是花钱的大头。我家80平全屋软装只花了5.2万。\n\n**🛋️ 客厅（1.2万）**\n沙发4500、茶几800、电视柜1200、窗帘1600、地毯600、装饰画300\n\n**🛏️ 主卧（0.8万）**\n床+床垫4000、衣柜2500、床头柜400、窗帘1000\n\n**🍳 家电（2.2万）**\n冰箱5000、洗衣机3000、空调×3 9000、热水器2000、烟灶3000\n\n**💡 省钱技巧**\n大件家电618/双11买，能省30%。沙发和床去工厂店，比商场便宜一半。",
      coverImageUrl: "https://images.unsplash.com/photo-1585412727339-54e4bae3bbf9?w=400&h=400&fit=crop",
      categorySlug: "furnishing", stageSlug: "furnishing", tagSlug: "saving"
    },
    {
      title: "装修公司报价单怎么看？教你识别这8种增项套路",
      summary: "报价单上的小字和大坑，看清楚再签字，不然分分钟多花3万…",
      body: "装修公司的报价单上面全是套路。这8种最常见的增项方式你一定要知道。\n\n**套路1：水电按实结算**\n签合同前口头说水电七八千，做完账单变一万五。\n\n**套路2：不含拆砌墙**\n报价里故意漏掉，开工再说要加钱。\n\n**套路3：瓷砖铺贴只含常规尺寸**\n你选了大砖或异形砖？加钱。\n\n**套路4：吊顶按米算**\n一米看着不贵，一圈算下来几千块。\n\n**套路5-8**\n防水高度不够要加刷、墙面找平另算、垃圾清运不管、管理费和设计费重复收。\n\n**💡 对策：签闭口合同，约定增项不超过总价5%。**",
      coverImageUrl: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=400&h=400&fit=crop",
      categorySlug: "budget", stageSlug: "preparation", tagSlug: "pitfall"
    },
    {
      title: "墙固地固到底要不要刷？别再被装修公司忽悠了",
      summary: "这个黄墙绿地是装修公司的利润密码，看完你就明白了…",
      body: "开工第一天，工人满屋刷了一层黄黄绿绿的东西，告诉你这是墙固地固。\n\n**什么是墙固地固？**\n说白了就是界面剂。作用是固化墙面地面的松散颗粒，防止起砂。\n\n**真的需要吗？**\n要看情况。新房墙面如果水泥砂浆质量好，根本不需要。老房翻新的墙面掉沙，或者铲墙皮后墙面起灰才需要。\n\n**装修公司为什么极力推荐？**\n因为利润高。一桶墙固几十块钱，刷一屋报价几百到上千。而且刷完黄墙绿地看着很专业，业主觉得钱花得值。",
      coverImageUrl: "https://images.unsplash.com/photo-1562259929-b4e1fd3aef09?w=400&h=400&fit=crop",
      categorySlug: "painting", stageSlug: "painting", tagSlug: "saving"
    },
    {
      title: "水电改造最容易漏掉的12个点位，你家漏了几个？",
      summary: "插座留少了天天拉排插，装错了位置等于没装…",
      body: "水电定位的时候你一定会漏掉这些位置。装完再想补，只能走明线。\n\n**😱 最容易漏掉的插座**\n1. 玄关烘鞋器插座\n2. 厨房垃圾处理器插座\n3. 卫生间智能马桶插座\n4. 阳台电动晾衣架插座\n5. 窗帘盒旁边电动窗帘插座\n6. 餐桌下面地插（吃火锅用）\n7. 走廊夜灯插座\n8. 衣柜内感应灯电源\n9. 摄像头插座（入户门上方）\n10. 扫地机器人插座\n11. 厨房燃气报警器插座\n12. 弱电箱内光猫路由器电源",
      coverImageUrl: "https://images.unsplash.com/photo-1581092921461-39b5c25bebb3?w=400&h=400&fit=crop",
      categorySlug: "electrical", stageSlug: "electrical", tagSlug: "checklist"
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
