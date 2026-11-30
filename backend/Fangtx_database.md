# Fangtx_database.md · 数据库记录

> 记录规则：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT）。
> 要求仅凭此文件即可在新机器上完整重建数据库。

数据库：MySQL
- 用户名：root
- 数据库名：见 backend/.env 的 DB_NAME

---

## 初始化

```sql
-- 创建数据库（名称与 backend/.env 中 DB_NAME 保持一致）
CREATE DATABASE IF NOT EXISTS webdesign
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_general_ci;
```

## 科技新闻表 Fangtx_tech_news（2026-11-19 22:12:00）

```sql
-- 建表：科技新闻表，字段名均以 Fangtx_ 开头
CREATE TABLE IF NOT EXISTS Fangtx_tech_news (
  Fangtx_id INT AUTO_INCREMENT PRIMARY KEY,
  Fangtx_title VARCHAR(200) NOT NULL COMMENT '新闻标题',
  Fangtx_source VARCHAR(100) NOT NULL COMMENT '新闻来源',
  Fangtx_category VARCHAR(50) NOT NULL COMMENT '新闻分类',
  Fangtx_summary TEXT NOT NULL COMMENT '新闻摘要',
  Fangtx_publish_time DATETIME NOT NULL COMMENT '发布时间',
  Fangtx_link VARCHAR(500) NOT NULL COMMENT '原文链接',
  Fangtx_views INT NOT NULL DEFAULT 0 COMMENT '阅读量'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 插入 10 条真实业务意义的测试数据
INSERT INTO Fangtx_tech_news
  (Fangtx_title, Fangtx_source, Fangtx_category, Fangtx_summary, Fangtx_publish_time, Fangtx_link, Fangtx_views)
VALUES
  ('OpenAI 发布 GPT-5 模型，多模态推理能力显著提升', '科技日报', '人工智能', 'OpenAI 正式推出新一代大模型 GPT-5，在文本、图像与语音的多模态理解上取得突破，推理速度较上一代提升约 2 倍。', '2026-11-18 09:30:00', 'https://example.com/news/gpt5-release', 15820),
  ('华为 Mate 80 系列正式开售，搭载自研麒麟芯片', '华为官网', '智能手机', '华为 Mate 80 系列面向全球开售，全系搭载新一代自研麒麟处理器，影像系统与卫星通信能力同步升级。', '2026-11-17 10:00:00', 'https://example.com/news/huawei-mate80', 23410),
  ('特斯拉 FSD 自动驾驶系统获得中国道路测试许可', '路透社', '自动驾驶', '特斯拉 FSD 完全自动驾驶系统获批在中国开展公开道路测试，标志其智能驾驶技术进入新的验证阶段。', '2026-11-16 14:20:00', 'https://example.com/news/tesla-fsd-china', 18960),
  ('英伟达发布新一代 Blackwell Ultra GPU，算力提升 40%', '英伟达官网', '硬件芯片', '英伟达推出 Blackwell Ultra 架构 GPU，面向数据中心与 AI 训练场景，单卡算力较前代提升约 40%。', '2026-11-15 11:00:00', 'https://example.com/news/nvidia-blackwell-ultra', 31250),
  ('中国空间站完成新一轮科学实验设备部署', '新华社', '航天科技', '中国空间站顺利完成后续科学实验柜的在轨部署，涵盖生命科学、材料科学等多个前沿研究方向。', '2026-11-14 08:45:00', 'https://example.com/news/space-station-lab', 12740),
  ('字节跳动推出豆包大模型 2.0，代码生成能力开源', '36氪', '人工智能', '字节跳动发布豆包大模型 2.0 版本，并开源其代码生成专项模型，在多项编程基准测试中表现优异。', '2026-11-13 16:10:00', 'https://example.com/news/doubao-2', 20180),
  ('苹果 Vision Pro 头显 2026 年出货量突破百万台', '彭博社', '消费电子', '市场研究数据显示，苹果 Vision Pro 空间计算头显累计出货量已突破一百万台，超出此前市场预期。', '2026-11-12 13:05:00', 'https://example.com/news/vision-pro-sales', 14320),
  ('比亚迪刀片电池 2.0 发布，能量密度提升 25%', '比亚迪官网', '新能源', '比亚迪发布第二代刀片电池技术，能量密度提升 25%，并支持更快的充电速度与更长的使用寿命。', '2026-11-11 09:15:00', 'https://example.com/news/byd-blade-battery-2', 17650),
  ('微软 Azure 云业务营收创新高，AI 服务贡献显著', '微软财报', '云计算', '微软最新季度财报显示 Azure 云业务营收创历史新高，其中 AI 相关服务成为主要增长驱动力。', '2026-11-10 15:40:00', 'https://example.com/news/azure-revenue', 11980),
  ('小米汽车新车型开启预售，续航里程达 1200 公里', '小米官网', '智能汽车', '小米汽车全新车型正式开启预售，搭载新一代电池包与电驱系统，CLTC 综合续航里程达到 1200 公里。', '2026-11-09 10:20:00', 'https://example.com/news/xiaomi-ev-new', 26540);
```

## 图文列表表 Fangtx_gallery（2026-11-19 22:17:00）

```sql
-- 建表：图文列表表，字段名均以 Fangtx_ 开头
CREATE TABLE IF NOT EXISTS Fangtx_gallery (
  Fangtx_id INT AUTO_INCREMENT PRIMARY KEY,
  Fangtx_title VARCHAR(200) NOT NULL COMMENT '图文标题',
  Fangtx_image VARCHAR(300) NOT NULL COMMENT '封面图片路径',
  Fangtx_category VARCHAR(50) NOT NULL COMMENT '图文分类',
  Fangtx_description TEXT NOT NULL COMMENT '图文简介',
  Fangtx_author VARCHAR(100) NOT NULL COMMENT '作者',
  Fangtx_publish_time DATETIME NOT NULL COMMENT '发布时间',
  Fangtx_likes INT NOT NULL DEFAULT 0 COMMENT '点赞数'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- 插入 10 条真实业务意义的测试数据（封面图片为 frontend/images/ 下的原生 SVG）
INSERT INTO Fangtx_gallery
  (Fangtx_title, Fangtx_image, Fangtx_category, Fangtx_description, Fangtx_author, Fangtx_publish_time, Fangtx_likes)
VALUES
  ('当人工智能走进日常生活', 'images/Fangtx_pic_01.svg', '人工智能', '从智能音箱到自动驾驶，人工智能正在悄然改变我们的每一天。本文带你梳理那些已经落地的应用。', '林知远', '2026-11-18 09:00:00', 2340),
  ('一个人的远方：城市漫游指南', 'images/Fangtx_pic_02.svg', '旅行', '不必远行千里，城市街巷里也藏着惊喜。收下这份漫游指南，重新发现熟悉的城市。', '苏念', '2026-11-17 11:30:00', 1820),
  ('手冲咖啡的味觉哲学', 'images/Fangtx_pic_03.svg', '生活', '一杯好咖啡，是水温、研磨与时间的精准配合。走进手冲咖啡的世界，感受慢下来的美好。', '陈默', '2026-11-16 14:15:00', 1560),
  ('用镜头捕捉城市的光影', 'images/Fangtx_pic_04.svg', '摄影', '晨昏交替之间，光线赋予城市不同的情绪。分享几个实用的光影摄影构图技巧。', '顾青', '2026-11-15 08:40:00', 2980),
  ('音乐是如何影响情绪的', 'images/Fangtx_pic_05.svg', '音乐', '为什么有些旋律能让人瞬间落泪？从心理学角度解读音乐与情绪之间的奇妙联系。', '周音', '2026-11-14 16:20:00', 3210),
  ('在书香中安放心灵', 'images/Fangtx_pic_06.svg', '阅读', '碎片化时代，深度阅读显得愈发珍贵。推荐几本值得反复品读的好书。', '许文', '2026-11-13 10:05:00', 1420),
  ('坚持运动的第一个月', 'images/Fangtx_pic_07.svg', '健身', '从零开始的健身记录，分享新手最容易坚持的训练方式与饮食心得。', '李燃', '2026-11-12 07:30:00', 2760),
  ('数码好物提升幸福感', 'images/Fangtx_pic_08.svg', '科技', '盘点那些真正提升生活品质的数码设备，让科技服务于日常而非制造负担。', '吴极', '2026-11-11 13:45:00', 2090),
  ('去山野间寻找自然的声音', 'images/Fangtx_pic_09.svg', '自然', '远离喧嚣，走进山林。一次徒步带来的不仅是风景，更是内心的平静。', '沈野', '2026-11-10 09:50:00', 1880),
  ('人间烟火，最抚凡人心', 'images/Fangtx_pic_10.svg', '美食', '从街边小馆到家常味道，用味蕾记录那些温暖而真实的生活瞬间。', '何味', '2026-11-09 18:10:00', 3540);
```

## 知识库文件表 Fangtx_knowledge_file 与分块表 Fangtx_knowledge_chunk（2026-11-23 14:20:00）

```sql
-- 知识库文件表
CREATE TABLE IF NOT EXISTS Fangtx_knowledge_file (
  Fangtx_id INT AUTO_INCREMENT PRIMARY KEY,
  Fangtx_filename VARCHAR(255) NOT NULL COMMENT '原始文件名',
  Fangtx_stored_name VARCHAR(255) NOT NULL COMMENT '服务器存储文件名',
  Fangtx_file_type VARCHAR(20) NOT NULL COMMENT '文件类型: doc/docx/ppt/pptx/pdf/txt/md',
  Fangtx_file_size INT NOT NULL DEFAULT 0 COMMENT '文件大小(字节)',
  Fangtx_chunk_count INT NOT NULL DEFAULT 0 COMMENT '分块数量',
  Fangtx_status VARCHAR(20) NOT NULL DEFAULT 'ready' COMMENT '状态: ready/error',
  Fangtx_upload_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库文件表';

-- 知识库文本分块表
CREATE TABLE IF NOT EXISTS Fangtx_knowledge_chunk (
  Fangtx_id INT AUTO_INCREMENT PRIMARY KEY,
  Fangtx_file_id INT NOT NULL COMMENT '所属文件ID',
  Fangtx_chunk_index INT NOT NULL COMMENT '分块序号',
  Fangtx_content TEXT NOT NULL COMMENT '分块文本内容',
  KEY Fangtx_idx_file (Fangtx_file_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库文本分块表';

-- 测试数据：8 个知识库文件
INSERT INTO Fangtx_knowledge_file
(Fangtx_id, Fangtx_filename, Fangtx_stored_name, Fangtx_file_type, Fangtx_file_size, Fangtx_chunk_count, Fangtx_status, Fangtx_upload_time) VALUES
(1, '智能客服FAQ.docx', 'Fangtx_service_faq.docx', 'docx', 2708, 14, 'ready', '2026-11-23 10:00:00'),
(2, '项目介绍.pptx', 'Fangtx_project_intro.pptx', 'pptx', 5613, 5, 'ready', '2026-11-23 10:05:00'),
(3, '会员权益说明.txt', 'Fangtx_member_benefits.txt', 'txt', 1024, 4, 'ready', '2026-11-23 10:10:00'),
(4, '产品保修政策.docx', 'Fangtx_warranty_policy.docx', 'docx', 2048, 6, 'ready', '2026-11-23 10:15:00'),
(5, '退换货流程.txt', 'Fangtx_return_guide.txt', 'txt', 896, 3, 'ready', '2026-11-23 10:20:00'),
(6, '配送服务说明.pdf', 'Fangtx_delivery.pdf', 'pdf', 3584, 5, 'ready', '2026-11-23 10:25:00'),
(7, '账号安全指南.md', 'Fangtx_account_security.md', 'md', 1536, 4, 'ready', '2026-11-23 10:30:00'),
(8, '支付方式介绍.pptx', 'Fangtx_payment.pptx', 'pptx', 4096, 4, 'ready', '2026-11-23 10:35:00');

-- 测试数据：知识分块（33 条，节选，完整 INSERT 见 backend/Fangtx_knowledge_init.sql）
INSERT INTO Fangtx_knowledge_chunk (Fangtx_file_id, Fangtx_chunk_index, Fangtx_content) VALUES
(1, 0, '方天箫智能客服知识库。本文档包含常见问题的标准答复，用于自动客服系统检索。每条知识由问题与答案组成。'),
(1, 1, '问题1：你们的工作时间是什么时候？ 答案1：我们的在线客服工作时间为每周一至周日 09:00 至 21:00，节假日照常服务。非工作时间留言会在次日 10:00 前回复。'),
(1, 2, '问题2：如何联系人工客服？ 答案2：您可以在页面右下角点击"联系人工"按钮，或拨打客服热线 400-888-1234。高峰期建议优先使用在线客服，平均等待时间约 2 分钟。'),
(2, 0, '知乎的模仿与制作 · 项目介绍。项目名称：知乎的模仿与制作（模仿）。开发者：方天箫，学号 24001010733。项目目标：模仿知乎的核心页面与交互，实践前后端分离开发。'),
(2, 1, '技术架构。前端：原生 HTML / CSS / JavaScript，不使用第三方库与 CDN。后端：Node.js + Express，RESTful 风格，端口 8733。数据库：MySQL，建表与字段统一使用 Fangtx_ 前缀。AI 能力：硅基流动 DeepSeek-V4-Flash 大模型。'),
(3, 0, '会员权益说明。注册会员享受积分累积，消费 1 元得 1 积分，积分可在积分商城兑换优惠券或实物礼品。'),
(4, 0, '产品保修政策。大部分电子产品保修期为 1 年，主要部件保修 2 年，自购买之日起计算。'),
(5, 0, '退换货流程。商品签收后 7 天内可无理由退货，15 天内可换货，商品需保持完好且配件齐全。'),
(6, 0, '配送服务说明。一线城市（北上广深）次日达，其他城市 2 至 4 天，偏远地区 5 至 7 天。'),
(7, 0, '账号安全指南。登录后在个人中心—账号安全—修改密码中操作，需验证原密码和手机验证码。'),
(8, 0, '支付方式介绍。支持微信支付、支付宝、银联云闪付以及主流银行卡。');
```

> 完整测试数据（33 条分块）见 `backend/Fangtx_knowledge_init.sql`，在新机器上可按文件顺序完整重建。

> 后续每次建表 / 改表 / 插入测试数据后，将继续按执行顺序在此追加 SQL。

---

## 2026-11-27 · Supabase（PostgreSQL）知乎新闻数据库

> 本次数据库使用 Supabase 托管 PostgreSQL，与上方 MySQL 库相互独立。
> 完整脚本见 `backend/Fangtx_supabase_init.sql` 与 `backend/Fangtx_supabase_seed.sql`。

执行顺序 1 —— 建表、外键、索引、RLS 与策略（完整 SQL 见 Fangtx_supabase_init.sql）：

```sql
CREATE TABLE public.fangtx_topic (
  fangtx_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  fangtx_name TEXT NOT NULL,
  fangtx_slug TEXT,
  fangtx_description TEXT,
  fangtx_followers INTEGER NOT NULL DEFAULT 0,
  fangtx_sort_order INTEGER NOT NULL DEFAULT 0,
  fangtx_created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.fangtx_author (
  fangtx_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  fangtx_name TEXT NOT NULL,
  fangtx_bio TEXT,
  fangtx_avatar_url TEXT,
  fangtx_followers INTEGER NOT NULL DEFAULT 0,
  fangtx_is_verified BOOLEAN NOT NULL DEFAULT false,
  fangtx_created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.fangtx_news (
  fangtx_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  fangtx_title TEXT NOT NULL,
  fangtx_summary TEXT,
  fangtx_topic_id BIGINT REFERENCES public.fangtx_topic(fangtx_id),
  fangtx_author_id BIGINT REFERENCES public.fangtx_author(fangtx_id),
  fangtx_source TEXT,
  fangtx_cover_url TEXT,
  fangtx_publish_time TIMESTAMPTZ NOT NULL DEFAULT now(),
  fangtx_view_count INTEGER NOT NULL DEFAULT 0,
  fangtx_like_count INTEGER NOT NULL DEFAULT 0,
  fangtx_is_hot BOOLEAN NOT NULL DEFAULT false,
  fangtx_created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX fangtx_news_topic_idx ON public.fangtx_news(fangtx_topic_id);
CREATE INDEX fangtx_news_publish_idx ON public.fangtx_news(fangtx_publish_time DESC);

ALTER TABLE public.fangtx_topic ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fangtx_author ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fangtx_news ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON TABLE public.fangtx_topic TO anon, authenticated;
GRANT SELECT ON TABLE public.fangtx_author TO anon, authenticated;
GRANT SELECT ON TABLE public.fangtx_news TO anon, authenticated;

-- 撤销 anon/authenticated 的默认写权限，写入仅 service_role（RLS 无写策略 + 表级无写授权）
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.fangtx_topic FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.fangtx_author FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.fangtx_news FROM anon, authenticated;
GRANT ALL ON TABLE public.fangtx_topic TO service_role;
GRANT ALL ON TABLE public.fangtx_author TO service_role;
GRANT ALL ON TABLE public.fangtx_news TO service_role;

CREATE POLICY "允许匿名读取" ON public.fangtx_topic FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "允许匿名读取" ON public.fangtx_author FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "允许匿名读取" ON public.fangtx_news FOR SELECT TO anon, authenticated USING (true);
```

执行顺序 2 —— 插入测试数据（每表 8 条中文模拟数据，完整 INSERT 见 Fangtx_supabase_seed.sql）：

```sql
INSERT INTO public.fangtx_topic (fangtx_name, fangtx_slug, fangtx_description, fangtx_followers, fangtx_sort_order) VALUES
('人工智能', 'ai', '聚焦大模型、算法与智能应用的前沿讨论', 1286000, 1),
('科技数码', 'digital', '手机、电脑与智能硬件的评测和选购经验', 986400, 2),
('互联网', 'internet', '行业动态、产品观察与平台经济分析', 875200, 3),
('财经商业', 'finance', '宏观经济、投资理财与创业公司观察', 654300, 4),
('社会观察', 'society', '热点事件解读与公共议题理性讨论', 543100, 5),
('科学探索', 'science', '基础科学研究、航天与自然科学普及', 432800, 6),
('职场发展', 'career', '求职经验、职业规划与团队协作方法', 321500, 7),
('文化娱乐', 'culture', '影视、阅读与流行文化的内容分享', 298700, 8);

INSERT INTO public.fangtx_author (fangtx_name, fangtx_bio, fangtx_avatar_url, fangtx_followers, fangtx_is_verified) VALUES
('知乎科技', '知乎官方科技账号，每日精选前沿科技资讯', NULL, 1286000, true),
('AI 观察者', '关注大模型落地与 AI 产业趋势的独立作者', NULL, 386400, true),
('数码老张', '十年数码评测经验，专注真实场景体验分享', NULL, 275200, true),
('财经观察员', '财经媒体从业者，擅长用数据解读商业事件', NULL, 198300, true),
('深度报道组', '专注社会热点的深度调查与事实核查', NULL, 156700, false),
('科学漫谈', '科普创作者，让复杂科学变得通俗易懂', NULL, 143500, true),
('职场引路人', '人力资源从业者，分享求职与成长方法论', NULL, 98600, false),
('光影记录者', '影视与文化的长期观察者，每周更新片单', NULL, 76400, false);

INSERT INTO public.fangtx_news (fangtx_title, fangtx_summary, fangtx_topic_id, fangtx_author_id, fangtx_source, fangtx_cover_url, fangtx_publish_time, fangtx_view_count, fangtx_like_count, fangtx_is_hot) VALUES
('国产大模型迎来密集更新，多模态能力成为竞争焦点', '近一个月多家厂商发布新一代大模型，长文本理解、图像生成与工具调用能力显著提升，行业竞争从参数规模转向实际应用效果。', 1, 2, '知乎日报', 'images/Fangtx_cover_01.svg', '2026-11-26 09:30:00+08', 186420, 12580, true),
('2026 年旗舰手机影像横评：谁才是真正的夜景之王', '我们选取八款主流旗舰机型，在暗光、逆光、人像等场景下进行实拍对比，用同一套标准给出客观结论。', 2, 3, '数码实验室', 'images/Fangtx_cover_02.svg', '2026-11-25 14:20:00+08', 142680, 8960, true),
('开源社区加速崛起：国内开发者贡献量连续三个季度增长', '最新社区报告显示，国内开发者在基础软件与 AI 工具链方向的贡献持续上升，开源正在成为技术创新的重要基础设施。', 3, 1, '知乎科技', 'images/Fangtx_cover_03.svg', '2026-11-24 11:05:00+08', 98530, 6240, false),
('消费回暖信号显现：三季度服务零售额同比增长明显', '文旅、餐饮与本地生活服务成为增长主力，专家提醒关注结构分化与居民消费意愿的持续修复。', 4, 4, '财经观察', 'images/Fangtx_cover_04.svg', '2026-11-23 16:45:00+08', 76210, 4180, false),
('城市公共交通优化观察：让通勤更高效的三个关键改变', '从线路调整到换乘体验，多个城市正在用更精细的运营方式提升公共交通吸引力，市民反馈呈现积极变化。', 5, 5, '城市观察', 'images/Fangtx_cover_05.svg', '2026-11-22 08:15:00+08', 65840, 3920, false),
('好奇号之后：人类火星探索下一步要回答哪些问题', '随着采样返回计划推进，火星地质、气候与潜在生命痕迹成为下一阶段研究重点，科学家解释了其中的关键难点。', 6, 6, '科学漫谈', 'images/Fangtx_cover_06.svg', '2026-11-21 20:10:00+08', 54320, 3610, false),
('秋招复盘：技术岗面试最常考察的五类能力', '结合上百份面经与一线面试官反馈，总结技术岗在基础、项目、沟通与工程思维上的高频考察点。', 7, 7, '职场周刊', 'images/Fangtx_cover_07.svg', '2026-11-20 19:00:00+08', 47860, 2870, false),
('年度片单出炉：十部值得反复观看的华语电影', '从叙事结构到影像表达，我们挑选了十部经得起时间检验的华语作品，并附上观影理由与适合人群。', 8, 8, '光影记录', 'images/Fangtx_cover_08.svg', '2026-11-19 10:40:00+08', 39540, 2140, false);
```
