/*
 * 姓名：方天箫 | 学号：24001010733 | 时间：2026-11-27 | 大模型：Tencent Hunyuan Hy
 * 文件：js/Fangtx_supabase.js
 * 说明：知乎新闻 Supabase 数据页脚本 —— 用原生 fetch 请求 Supabase REST(PostgREST)，
 *       读取 fangtx_news / fangtx_topic / fangtx_author 三张表并渲染。
 *       服务器返回的数据与错误信息统一输出到浏览器控制台。
 */
(function () {
  'use strict';

  var Fangtx_cfg = window.Fangtx_supabaseConfig || { Fangtx_baseUrl: '', Fangtx_anonKey: '' };
  var Fangtx_keyInput = document.getElementById('Fangtx_keyInput');
  var Fangtx_keyBtn = document.getElementById('Fangtx_keyBtn');
  var Fangtx_result = document.getElementById('Fangtx_result');
  var Fangtx_newsList = document.getElementById('Fangtx_newsList');
  var Fangtx_topicList = document.getElementById('Fangtx_topicList');
  var Fangtx_authorList = document.getElementById('Fangtx_authorList');
  var Fangtx_rawToggle = document.getElementById('Fangtx_rawToggle');
  var Fangtx_rawBox = document.getElementById('Fangtx_rawBox');

  // localStorage 记忆本机填写的密钥，避免重复粘贴
  try {
    Fangtx_cfg.Fangtx_anonKey = localStorage.getItem('Fangtx_supabase_anonKey') || Fangtx_cfg.Fangtx_anonKey;
  } catch (Fangtx_error) {
    console.warn('[Fangtx] 无法读取本地密钥缓存:', Fangtx_error);
  }
  Fangtx_keyInput.value = Fangtx_cfg.Fangtx_anonKey || '';

  // 工具：格式化数字
  function Fangtx_formatNumber(Fangtx_num) {
    return Number(Fangtx_num || 0).toLocaleString('zh-CN');
  }

  // 工具：格式化日期
  function Fangtx_formatDate(Fangtx_value) {
    if (!Fangtx_value) return '-';
    var Fangtx_date = new Date(Fangtx_value);
    if (isNaN(Fangtx_date.getTime())) return Fangtx_value;
    return Fangtx_date.getFullYear() + '-' +
      String(Fangtx_date.getMonth() + 1).padStart(2, '0') + '-' +
      String(Fangtx_date.getDate()).padStart(2, '0') + ' ' +
      String(Fangtx_date.getHours()).padStart(2, '0') + ':' +
      String(Fangtx_date.getMinutes()).padStart(2, '0');
  }

  // 显示状态提示
  function Fangtx_showResult(Fangtx_isOk, Fangtx_message) {
    Fangtx_result.className = 'Fangtx_result ' + (Fangtx_isOk ? 'Fangtx_resultIsOk' : 'Fangtx_resultIsError');
    Fangtx_result.textContent = (Fangtx_isOk ? '✓ ' : '✕ ') + Fangtx_message;
  }

  // 构造 REST 完整 URL
  function Fangtx_restUrl(Fangtx_table, Fangtx_query) {
    return Fangtx_cfg.Fangtx_baseUrl.replace(/\/+$/, '') + '/rest/v1/' + Fangtx_table + '?' + Fangtx_query;
  }

  // 更新三个接口链接（含 apikey 查询参数，便于新窗口直接打开）
  function Fangtx_updateLinks() {
    var Fangtx_key = Fangtx_cfg.Fangtx_anonKey || '';
    var Fangtx_suffix = Fangtx_key ? '&apikey=' + encodeURIComponent(Fangtx_key) : '';
    document.getElementById('Fangtx_linkNews').href = Fangtx_restUrl('fangtx_news', 'select=*' + Fangtx_suffix);
    document.getElementById('Fangtx_linkTopic').href = Fangtx_restUrl('fangtx_topic', 'select=*' + Fangtx_suffix);
    document.getElementById('Fangtx_linkAuthor').href = Fangtx_restUrl('fangtx_author', 'select=*' + Fangtx_suffix);
  }

  // 原生 fetch 请求 Supabase REST 表
  function Fangtx_fetchTable(Fangtx_table, Fangtx_query) {
    var Fangtx_url = Fangtx_restUrl(Fangtx_table, Fangtx_query);
    return fetch(Fangtx_url, {
      method: 'GET',
      headers: {
        'apikey': Fangtx_cfg.Fangtx_anonKey,
        'Authorization': 'Bearer ' + Fangtx_cfg.Fangtx_anonKey,
        'Accept': 'application/json'
      }
    }).then(function (Fangtx_response) {
      console.log('[Fangtx] REST 响应:', Fangtx_table, Fangtx_response.status);
      if (!Fangtx_response.ok) {
        throw new Error('HTTP ' + Fangtx_response.status + ' ' + Fangtx_response.statusText);
      }
      return Fangtx_response.json();
    }).then(function (Fangtx_data) {
      console.log('[Fangtx] 服务器返回数据 [' + Fangtx_table + ']:', Fangtx_data);
      return Fangtx_data;
    });
  }

  // 渲染概览统计
  function Fangtx_renderOverview(Fangtx_news, Fangtx_topics, Fangtx_authors) {
    var Fangtx_views = 0;
    for (var Fangtx_i = 0; Fangtx_i < Fangtx_news.length; Fangtx_i++) {
      Fangtx_views += Number(Fangtx_news[Fangtx_i].fangtx_view_count || 0);
    }
    document.getElementById('Fangtx_newsCount').textContent = Fangtx_news.length;
    document.getElementById('Fangtx_topicCount').textContent = Fangtx_topics.length;
    document.getElementById('Fangtx_authorCount').textContent = Fangtx_authors.length;
    document.getElementById('Fangtx_viewsSum').textContent = Fangtx_formatNumber(Fangtx_views);
  }

  // 渲染新闻列表
  function Fangtx_renderNews(Fangtx_news, Fangtx_topicMap, Fangtx_authorMap) {
    Fangtx_newsList.innerHTML = '';
    for (var Fangtx_i = 0; Fangtx_i < Fangtx_news.length; Fangtx_i++) {
      var Fangtx_item = Fangtx_news[Fangtx_i];
      var Fangtx_topic = Fangtx_topicMap[Fangtx_item.fangtx_topic_id] || {};
      var Fangtx_author = Fangtx_authorMap[Fangtx_item.fangtx_author_id] || {};

      var Fangtx_card = document.createElement('article');
      Fangtx_card.className = 'Fangtx_newsCard';

      var Fangtx_cover = document.createElement('img');
      Fangtx_cover.className = 'Fangtx_newsCover';
      Fangtx_cover.src = Fangtx_item.fangtx_cover_url || 'images/Fangtx_pic_01.svg';
      Fangtx_cover.alt = Fangtx_item.fangtx_title;

      var Fangtx_body = document.createElement('div');
      Fangtx_body.className = 'Fangtx_newsBody';

      var Fangtx_top = document.createElement('div');
      Fangtx_top.className = 'Fangtx_newsTop';
      var Fangtx_topicTag = document.createElement('span');
      Fangtx_topicTag.className = 'Fangtx_newsTopic';
      Fangtx_topicTag.textContent = Fangtx_topic.fangtx_name || '知乎新闻';
      Fangtx_top.appendChild(Fangtx_topicTag);
      if (Fangtx_item.fangtx_is_hot) {
        var Fangtx_hotTag = document.createElement('span');
        Fangtx_hotTag.className = 'Fangtx_newsHot';
        Fangtx_hotTag.textContent = '热榜';
        Fangtx_top.appendChild(Fangtx_hotTag);
      }

      var Fangtx_title = document.createElement('h3');
      Fangtx_title.className = 'Fangtx_newsTitle';
      Fangtx_title.textContent = Fangtx_item.fangtx_title;

      var Fangtx_summary = document.createElement('p');
      Fangtx_summary.className = 'Fangtx_newsSummary';
      Fangtx_summary.textContent = Fangtx_item.fangtx_summary || '';

      var Fangtx_meta = document.createElement('div');
      Fangtx_meta.className = 'Fangtx_newsMeta';
      var Fangtx_left = document.createElement('span');
      Fangtx_left.textContent = (Fangtx_author.fangtx_name || Fangtx_item.fangtx_source || '知乎') +
        ' · ' + Fangtx_formatDate(Fangtx_item.fangtx_publish_time);
      var Fangtx_right = document.createElement('span');
      Fangtx_right.textContent = '阅读 ' + Fangtx_formatNumber(Fangtx_item.fangtx_view_count) +
        ' · 赞 ' + Fangtx_formatNumber(Fangtx_item.fangtx_like_count);
      Fangtx_meta.appendChild(Fangtx_left);
      Fangtx_meta.appendChild(Fangtx_right);

      Fangtx_body.appendChild(Fangtx_top);
      Fangtx_body.appendChild(Fangtx_title);
      Fangtx_body.appendChild(Fangtx_summary);
      Fangtx_body.appendChild(Fangtx_meta);
      Fangtx_card.appendChild(Fangtx_cover);
      Fangtx_card.appendChild(Fangtx_body);
      Fangtx_newsList.appendChild(Fangtx_card);
    }
  }

  // 渲染话题分类
  function Fangtx_renderTopics(Fangtx_topics, Fangtx_topicMap) {
    Fangtx_topicList.innerHTML = '';
    var Fangtx_sorted = Fangtx_topics.slice().sort(function (Fangtx_a, Fangtx_b) {
      return Number(Fangtx_a.fangtx_sort_order || 0) - Number(Fangtx_b.fangtx_sort_order || 0);
    });
    for (var Fangtx_i = 0; Fangtx_i < Fangtx_sorted.length; Fangtx_i++) {
      var Fangtx_item = Fangtx_sorted[Fangtx_i];
      var Fangtx_row = document.createElement('div');
      Fangtx_row.className = 'Fangtx_topicItem';

      var Fangtx_order = document.createElement('span');
      Fangtx_order.className = 'Fangtx_topicOrder';
      Fangtx_order.textContent = Fangtx_item.fangtx_sort_order;

      var Fangtx_main = document.createElement('div');
      Fangtx_main.className = 'Fangtx_itemMain';
      var Fangtx_name = document.createElement('div');
      Fangtx_name.className = 'Fangtx_itemName';
      Fangtx_name.textContent = Fangtx_item.fangtx_name;
      var Fangtx_desc = document.createElement('div');
      Fangtx_desc.className = 'Fangtx_itemDesc';
      Fangtx_desc.textContent = Fangtx_item.fangtx_description || '';
      Fangtx_main.appendChild(Fangtx_name);
      Fangtx_main.appendChild(Fangtx_desc);

      var Fangtx_num = document.createElement('span');
      Fangtx_num.className = 'Fangtx_itemNum';
      Fangtx_num.textContent = Fangtx_formatNumber(Fangtx_item.fangtx_followers) + ' 关注';

      Fangtx_row.appendChild(Fangtx_order);
      Fangtx_row.appendChild(Fangtx_main);
      Fangtx_row.appendChild(Fangtx_num);
      Fangtx_topicList.appendChild(Fangtx_row);
    }
  }

  // 渲染作者
  function Fangtx_renderAuthors(Fangtx_authors) {
    Fangtx_authorList.innerHTML = '';
    for (var Fangtx_i = 0; Fangtx_i < Fangtx_authors.length; Fangtx_i++) {
      var Fangtx_item = Fangtx_authors[Fangtx_i];
      var Fangtx_row = document.createElement('div');
      Fangtx_row.className = 'Fangtx_authorItem';

      var Fangtx_avatar = document.createElement('span');
      Fangtx_avatar.className = 'Fangtx_authorAvatar';
      Fangtx_avatar.textContent = (Fangtx_item.fangtx_name || '?').charAt(0);

      var Fangtx_main = document.createElement('div');
      Fangtx_main.className = 'Fangtx_itemMain';
      var Fangtx_name = document.createElement('div');
      Fangtx_name.className = 'Fangtx_itemName';
      Fangtx_name.textContent = Fangtx_item.fangtx_name;
      if (Fangtx_item.fangtx_is_verified) {
        var Fangtx_verify = document.createElement('span');
        Fangtx_verify.className = 'Fangtx_verify';
        Fangtx_verify.textContent = '✓ 认证';
        Fangtx_name.appendChild(Fangtx_verify);
      }
      var Fangtx_desc = document.createElement('div');
      Fangtx_desc.className = 'Fangtx_itemDesc';
      Fangtx_desc.textContent = Fangtx_item.fangtx_bio || '';
      Fangtx_main.appendChild(Fangtx_name);
      Fangtx_main.appendChild(Fangtx_desc);

      var Fangtx_num = document.createElement('span');
      Fangtx_num.className = 'Fangtx_itemNum';
      Fangtx_num.textContent = Fangtx_formatNumber(Fangtx_item.fangtx_followers) + ' 粉丝';

      Fangtx_row.appendChild(Fangtx_avatar);
      Fangtx_row.appendChild(Fangtx_main);
      Fangtx_row.appendChild(Fangtx_num);
      Fangtx_authorList.appendChild(Fangtx_row);
    }
  }

  // 加载并渲染全部数据
  function Fangtx_loadAll() {
    if (!Fangtx_cfg.Fangtx_anonKey) {
      Fangtx_showResult(false, '请先在上方粘贴 Supabase 匿名读取密钥（anon / publishable key）并点击"保存并加载"。');
      console.error('[Fangtx] 缺少 Supabase 匿名密钥，无法读取开启 RLS 的表');
      return;
    }
    Fangtx_updateLinks();
    Fangtx_showResult(true, '正在通过 REST 接口读取 Supabase 数据…');

    Promise.all([
      Fangtx_fetchTable('fangtx_news', 'select=*&order=fangtx_publish_time.desc'),
      Fangtx_fetchTable('fangtx_topic', 'select=*&order=fangtx_sort_order.asc'),
      Fangtx_fetchTable('fangtx_author', 'select=*&order=fangtx_followers.desc')
    ]).then(function (Fangtx_results) {
      var Fangtx_news = Fangtx_results[0];
      var Fangtx_topics = Fangtx_results[1];
      var Fangtx_authors = Fangtx_results[2];

      var Fangtx_topicMap = {};
      for (var Fangtx_m = 0; Fangtx_m < Fangtx_topics.length; Fangtx_m++) {
        Fangtx_topicMap[Fangtx_topics[Fangtx_m].fangtx_id] = Fangtx_topics[Fangtx_m];
      }
      var Fangtx_authorMap = {};
      for (var Fangtx_n = 0; Fangtx_n < Fangtx_authors.length; Fangtx_n++) {
        Fangtx_authorMap[Fangtx_authors[Fangtx_n].fangtx_id] = Fangtx_authors[Fangtx_n];
      }

      Fangtx_renderOverview(Fangtx_news, Fangtx_topics, Fangtx_authors);
      Fangtx_renderNews(Fangtx_news, Fangtx_topicMap, Fangtx_authorMap);
      Fangtx_renderTopics(Fangtx_topics, Fangtx_topicMap);
      Fangtx_renderAuthors(Fangtx_authors);
      Fangtx_rawBox.textContent = JSON.stringify({
        fangtx_news: Fangtx_news,
        fangtx_topic: Fangtx_topics,
        fangtx_author: Fangtx_authors
      }, null, 2);

      Fangtx_showResult(true, '读取成功：新闻 ' + Fangtx_news.length + ' 条、话题 ' +
        Fangtx_topics.length + ' 条、作者 ' + Fangtx_authors.length + ' 条。');
    }).catch(function (Fangtx_error) {
      console.error('[Fangtx] 请求失败:', Fangtx_error);
      Fangtx_showResult(false, '请求失败：' + Fangtx_error.message + '。请检查密钥是否正确。');
    });
  }

  // 密钥保存按钮
  Fangtx_keyBtn.addEventListener('click', function () {
    Fangtx_cfg.Fangtx_anonKey = Fangtx_keyInput.value.trim();
    try {
      localStorage.setItem('Fangtx_supabase_anonKey', Fangtx_cfg.Fangtx_anonKey);
    } catch (Fangtx_error) {
      console.warn('[Fangtx] 无法缓存本地密钥:', Fangtx_error);
    }
    Fangtx_loadAll();
  });

  // 原始数据展开/折叠
  Fangtx_rawToggle.addEventListener('click', function () {
    var Fangtx_expanded = Fangtx_rawToggle.getAttribute('aria-expanded') === 'true';
    Fangtx_rawToggle.setAttribute('aria-expanded', String(!Fangtx_expanded));
    Fangtx_rawBox.hidden = Fangtx_expanded;
  });

  // Canvas 背景动画
  var Fangtx_canvas = document.getElementById('Fangtx_bgCanvas');
  var Fangtx_ctx = Fangtx_canvas.getContext('2d');
  var Fangtx_dpr = Math.min(window.devicePixelRatio || 1, 2);
  var Fangtx_width = 0;
  var Fangtx_height = 0;
  var Fangtx_particles = [];

  function Fangtx_createParticles() {
    Fangtx_particles = [];
    var Fangtx_count = Math.max(30, Math.min(Math.floor(Fangtx_width * Fangtx_height / 16000), 90));
    for (var Fangtx_i = 0; Fangtx_i < Fangtx_count; Fangtx_i++) {
      Fangtx_particles.push({
        x: Math.random() * Fangtx_width, y: Math.random() * Fangtx_height,
        vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5,
        r: Math.random() * 1.6 + 0.8
      });
    }
  }

  function Fangtx_resize() {
    Fangtx_width = window.innerWidth;
    Fangtx_height = window.innerHeight;
    Fangtx_canvas.width = Fangtx_width * Fangtx_dpr;
    Fangtx_canvas.height = Fangtx_height * Fangtx_dpr;
    Fangtx_canvas.style.width = Fangtx_width + 'px';
    Fangtx_canvas.style.height = Fangtx_height + 'px';
    Fangtx_ctx.setTransform(Fangtx_dpr, 0, 0, Fangtx_dpr, 0, 0);
    Fangtx_createParticles();
  }

  function Fangtx_draw() {
    Fangtx_ctx.clearRect(0, 0, Fangtx_width, Fangtx_height);
    for (var Fangtx_i = 0; Fangtx_i < Fangtx_particles.length; Fangtx_i++) {
      var Fangtx_p = Fangtx_particles[Fangtx_i];
      Fangtx_p.x += Fangtx_p.vx;
      Fangtx_p.y += Fangtx_p.vy;
      if (Fangtx_p.x < 0 || Fangtx_p.x > Fangtx_width) Fangtx_p.vx *= -1;
      if (Fangtx_p.y < 0 || Fangtx_p.y > Fangtx_height) Fangtx_p.vy *= -1;
      Fangtx_ctx.beginPath();
      Fangtx_ctx.arc(Fangtx_p.x, Fangtx_p.y, Fangtx_p.r, 0, Math.PI * 2);
      Fangtx_ctx.fillStyle = 'rgba(140, 190, 255, 0.8)';
      Fangtx_ctx.fill();
      for (var Fangtx_j = Fangtx_i + 1; Fangtx_j < Fangtx_particles.length; Fangtx_j++) {
        var Fangtx_o = Fangtx_particles[Fangtx_j];
        var Fangtx_dx = Fangtx_p.x - Fangtx_o.x;
        var Fangtx_dy = Fangtx_p.y - Fangtx_o.y;
        var Fangtx_dist = Math.sqrt(Fangtx_dx * Fangtx_dx + Fangtx_dy * Fangtx_dy);
        if (Fangtx_dist < 130) {
          Fangtx_ctx.beginPath();
          Fangtx_ctx.strokeStyle = 'rgba(106, 168, 255, ' + ((1 - Fangtx_dist / 130) * 0.42) + ')';
          Fangtx_ctx.lineWidth = 1;
          Fangtx_ctx.moveTo(Fangtx_p.x, Fangtx_p.y);
          Fangtx_ctx.lineTo(Fangtx_o.x, Fangtx_o.y);
          Fangtx_ctx.stroke();
        }
      }
    }
    requestAnimationFrame(Fangtx_draw);
  }

  window.addEventListener('resize', Fangtx_resize);
  Fangtx_resize();
  Fangtx_draw();
  console.log('[Fangtx] Supabase 知乎新闻页已加载，REST 基础地址:', Fangtx_cfg.Fangtx_baseUrl);

  Fangtx_updateLinks();
  if (Fangtx_cfg.Fangtx_anonKey) {
    Fangtx_loadAll();
  } else {
    Fangtx_showResult(false, '请先粘贴 Supabase 匿名读取密钥（anon / publishable key）并点击"保存并加载"。');
  }
})();
