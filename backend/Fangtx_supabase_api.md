# 姓名：方天箫 | 学号：24001010733 | 时间：2026-11-27 | 大模型：Tencent Hunyuan Hy

# 知乎新闻 Supabase 数据库说明

## 一、项目信息

- **Supabase 项目 URL（REST 基础地址）**：`https://xbntlhzhmpvllxbwzobv.supabase.co`
- **REST 接口根路径**：`{项目URL}/rest/v1/{表名}`
- **认证**：请求头需带 `apikey` 与 `Authorization: Bearer <anon key>`
- **权限模型**：三张表均开启 RLS，策略「允许匿名读取」对 `anon`、`authenticated` 开放 `SELECT`；
  未创建任何 `INSERT/UPDATE/DELETE` 策略，并显式 `REVOKE INSERT/UPDATE/DELETE/TRUNCATE FROM anon, authenticated`，
  同时 `GRANT ALL ... TO service_role`，即写入仅 `service_role` 可用（RLS 与表级授权双重保险）。
- **数据表**：3 张，表名全部小写英文并保留 `fangtx_` 前缀；每张表 8 条中文模拟数据。

## 二、表结构与字段说明

### 1. `fangtx_topic` —— 知乎新闻话题分类

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| fangtx_id | bigint | 主键，自增(identity) | 话题 ID |
| fangtx_name | text | NOT NULL | 话题名称，如「人工智能」 |
| fangtx_slug | text | 可空 | 英文标识，如 `ai` |
| fangtx_description | text | 可空 | 话题描述 |
| fangtx_followers | integer | NOT NULL，默认 0 | 关注人数 |
| fangtx_sort_order | integer | NOT NULL，默认 0 | 展示排序 |
| fangtx_created_at | timestamptz | NOT NULL，默认 now() | 创建时间 |

### 2. `fangtx_author` —— 知乎新闻作者

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| fangtx_id | bigint | 主键，自增(identity) | 作者 ID |
| fangtx_name | text | NOT NULL | 作者昵称 |
| fangtx_bio | text | 可空 | 作者简介 |
| fangtx_avatar_url | text | 可空 | 头像地址 |
| fangtx_followers | integer | NOT NULL，默认 0 | 粉丝数 |
| fangtx_is_verified | boolean | NOT NULL，默认 false | 是否认证作者 |
| fangtx_created_at | timestamptz | NOT NULL，默认 now() | 创建时间 |

### 3. `fangtx_news` —— 知乎新闻文章

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| fangtx_id | bigint | 主键，自增(identity) | 文章 ID |
| fangtx_title | text | NOT NULL | 新闻标题 |
| fangtx_summary | text | 可空 | 新闻摘要 |
| fangtx_topic_id | bigint | 外键 → fangtx_topic(fangtx_id) | 所属话题 |
| fangtx_author_id | bigint | 外键 → fangtx_author(fangtx_id) | 作者 |
| fangtx_source | text | 可空 | 来源，如「知乎日报」 |
| fangtx_cover_url | text | 可空 | 本地封面图路径 |
| fangtx_publish_time | timestamptz | NOT NULL，默认 now() | 发布时间 |
| fangtx_view_count | integer | NOT NULL，默认 0 | 阅读量 |
| fangtx_like_count | integer | NOT NULL，默认 0 | 点赞量 |
| fangtx_is_hot | boolean | NOT NULL，默认 false | 是否热榜 |
| fangtx_created_at | timestamptz | NOT NULL，默认 now() | 创建时间 |

索引：`fangtx_news_topic_idx`（话题 ID）、`fangtx_news_publish_idx`（发布时间倒序）。

## 三、REST 接口路径（PostgREST）

基础地址 `BASE = https://xbntlhzhmpvllxbwzobv.supabase.co/rest/v1`。

| 接口 | 方法 | 路径 | 说明 |
| --- | --- | --- | --- |
| 新闻列表 | GET | `BASE/fangtx_news?select=*` | 全部新闻 |
| 新闻按时间倒序 | GET | `BASE/fangtx_news?select=*&order=fangtx_publish_time.desc` | 前端实际使用 |
| 新闻按话题筛选 | GET | `BASE/fangtx_news?fangtx_topic_id=eq.1` | 筛选指定话题 |
| 新闻热榜 | GET | `BASE/fangtx_news?fangtx_is_hot=eq.true` | 只看热榜 |
| 新闻分页 | GET | `BASE/fangtx_news?select=*&limit=4&offset=0` | 每页 4 条 |
| 新闻关联查询 | GET | `BASE/fangtx_news?select=*,fangtx_topic(fangtx_name),fangtx_author(fangtx_name)` | 联表读取 |
| 话题列表 | GET | `BASE/fangtx_topic?select=*&order=fangtx_sort_order.asc` | 话题分类 |
| 作者列表 | GET | `BASE/fangtx_author?select=*&order=fangtx_followers.desc` | 作者列表 |
| 单条新闻 | GET | `BASE/fangtx_news?fangtx_id=eq.1` | 按主键查询 |

请求头示例：

```
apikey: <anon publishable key>
Authorization: Bearer <anon publishable key>
Accept: application/json
```

响应示例（数组，PostgREST 原生格式）：

```json
[
  {
    "fangtx_id": 1,
    "fangtx_title": "国产大模型迎来密集更新，多模态能力成为竞争焦点",
    "fangtx_topic_id": 1,
    "fangtx_author_id": 2,
    "fangtx_view_count": 186420,
    "fangtx_is_hot": true
  }
]
```

> 说明：与项目后端 `/api/*` 统一格式 `{code,msg,data}` 不同，Supabase REST 是标准 PostgREST，
> 直接返回 JSON 数组；错误返回 `{ "message": "..." }` 并配非 2xx 状态码。

## 四、前端页面

- `frontend/supabase.html` + `css/Fangtx_supabase.css` + `js/Fangtx_supabase.js`
- 纯原生 HTML / CSS / JavaScript，无第三方库、框架或 CDN 链接。
- 通过原生 `fetch` 带 `apikey` / `Authorization` 请求头读取三张表并渲染。
- 由于 anon key 由控制台按敏感信息处理，页面提供输入框，用户粘贴本机 anon key 后即自动加载；
  密钥保存在浏览器 localStorage，服务器返回数据与错误均输出到浏览器控制台。
- 本地封面图：`frontend/images/Fangtx_cover_01.svg` ~ `Fangtx_cover_08.svg`。

## 五、建表与数据脚本

- `backend/Fangtx_supabase_init.sql`：建表、外键、索引、RLS 与策略。
- `backend/Fangtx_supabase_seed.sql`：三张表各 8 条中文模拟数据。
