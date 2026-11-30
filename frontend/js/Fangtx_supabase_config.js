/*
 * 姓名：方天箫 | 学号：24001010733 | 时间：2026-11-27 | 大模型：Tencent Hunyuan Hy
 * 文件：js/Fangtx_supabase_config.js
 * 说明：Supabase 连接配置。anon/publishable key 为公开可发布密钥，可安全放在前端。
 *       如果此处留空，可在页面加载后于控制台提示中查看获取方式，或直接在页面顶部输入。
 */
window.Fangtx_supabaseConfig = {
  // Supabase 项目 REST 基础地址（Project URL）
  Fangtx_baseUrl: 'https://xbntlhzhmpvllxbwzobv.supabase.co',

  // 匿名读取密钥（anon / publishable key）。留空时页面会提示如何填写。
  // 获取路径：Supabase 控制台 → 项目 → Project Settings → API → Project API keys → anon / publishable key
  Fangtx_anonKey: ''
};
