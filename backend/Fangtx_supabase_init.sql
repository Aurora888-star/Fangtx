-- 姓名：方天箫 | 学号：24001010733 | 时间：2026-11-27 | 大模型：Tencent Hunyuan Hy
-- 文件：backend/Fangtx_supabase_init.sql
-- 说明：知乎新闻 Supabase 数据库初始化脚本（3 张表 + RLS + 匿名读取策略）
-- 表名与字段统一使用小写英文并保留 Fangtx_ 前缀（PostgreSQL 中标识符大小写不敏感）

-- ============================================================
-- 1. 话题分类表 fangtx_topic
-- ============================================================
CREATE TABLE public.fangtx_topic (
  fangtx_id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  fangtx_name        TEXT        NOT NULL,
  fangtx_slug        TEXT,
  fangtx_description TEXT,
  fangtx_followers   INTEGER     NOT NULL DEFAULT 0,
  fangtx_sort_order  INTEGER     NOT NULL DEFAULT 0,
  fangtx_created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.fangtx_topic IS '知乎新闻话题分类';

-- ============================================================
-- 2. 作者表 fangtx_author
-- ============================================================
CREATE TABLE public.fangtx_author (
  fangtx_id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  fangtx_name       TEXT        NOT NULL,
  fangtx_bio        TEXT,
  fangtx_avatar_url TEXT,
  fangtx_followers  INTEGER     NOT NULL DEFAULT 0,
  fangtx_is_verified BOOLEAN    NOT NULL DEFAULT false,
  fangtx_created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.fangtx_author IS '知乎新闻作者';

-- ============================================================
-- 3. 新闻文章表 fangtx_news
-- ============================================================
CREATE TABLE public.fangtx_news (
  fangtx_id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  fangtx_title       TEXT        NOT NULL,
  fangtx_summary     TEXT,
  fangtx_topic_id    BIGINT      REFERENCES public.fangtx_topic(fangtx_id),
  fangtx_author_id   BIGINT      REFERENCES public.fangtx_author(fangtx_id),
  fangtx_source      TEXT,
  fangtx_cover_url   TEXT,
  fangtx_publish_time TIMESTAMPTZ NOT NULL DEFAULT now(),
  fangtx_view_count  INTEGER     NOT NULL DEFAULT 0,
  fangtx_like_count  INTEGER     NOT NULL DEFAULT 0,
  fangtx_is_hot      BOOLEAN     NOT NULL DEFAULT false,
  fangtx_created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.fangtx_news IS '知乎新闻文章';

-- 索引：常用筛选字段
CREATE INDEX fangtx_news_topic_idx ON public.fangtx_news(fangtx_topic_id);
CREATE INDEX fangtx_news_publish_idx ON public.fangtx_news(fangtx_publish_time DESC);

-- ============================================================
-- RLS：三张表全部开启行级安全
-- 读取：anon / authenticated 允许匿名读取（USING true）
-- 写入：不为 anon / authenticated 创建 INSERT/UPDATE/DELETE 策略，
--       只有 service_role 可写（service_role 默认绕过 RLS）
-- ============================================================
ALTER TABLE public.fangtx_topic  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fangtx_author ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fangtx_news   ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON TABLE public.fangtx_topic  TO anon, authenticated;
GRANT SELECT ON TABLE public.fangtx_author TO anon, authenticated;
GRANT SELECT ON TABLE public.fangtx_news   TO anon, authenticated;

-- Supabase 默认给 anon/authenticated 全部表权限，显式撤销写权限做双重保险：
-- RLS 无写策略 + 表级无写授权 → 写入仅 service_role 可用
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.fangtx_topic  FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.fangtx_author FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.fangtx_news   FROM anon, authenticated;
GRANT ALL ON TABLE public.fangtx_topic  TO service_role;
GRANT ALL ON TABLE public.fangtx_author TO service_role;
GRANT ALL ON TABLE public.fangtx_news   TO service_role;

CREATE POLICY "允许匿名读取" ON public.fangtx_topic
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "允许匿名读取" ON public.fangtx_author
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "允许匿名读取" ON public.fangtx_news
  FOR SELECT TO anon, authenticated USING (true);
