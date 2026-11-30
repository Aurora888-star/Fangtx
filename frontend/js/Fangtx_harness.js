/*
 * 姓名：方天箫 | 学号：24001010733 | 时间：2026-11-25 | 大模型：Tencent Hunyuan Hy
 * 文件：js/Fangtx_harness.js
 * 说明：Harness Engineering 页面脚本 —— 调用文本抽取与图像识别接口，渲染结构化 JSON。
 *       发送给后端的数据与从后端接收的数据统一输出到浏览器控制台。
 */
(function () {
  'use strict';

  var Fangtx_sampleText = '手机轻薄手感很好，电池续航一整天，就是拍照夜景噪点太多，客服回复很慢。';
  var Fangtx_currentMode = 'text';
  var Fangtx_imageData = null;
  var Fangtx_imageMeta = null;
  var Fangtx_isSending = false;

  var Fangtx_tabText = document.getElementById('Fangtx_tabText');
  var Fangtx_tabImage = document.getElementById('Fangtx_tabImage');
  var Fangtx_panelText = document.getElementById('Fangtx_panelText');
  var Fangtx_panelImage = document.getElementById('Fangtx_panelImage');
  var Fangtx_textInput = document.getElementById('Fangtx_textInput');
  var Fangtx_sampleBtn = document.getElementById('Fangtx_sampleBtn');
  var Fangtx_extractBtn = document.getElementById('Fangtx_extractBtn');
  var Fangtx_fileInput = document.getElementById('Fangtx_fileInput');
  var Fangtx_uploadArea = document.getElementById('Fangtx_uploadArea');
  var Fangtx_previewBox = document.getElementById('Fangtx_previewBox');
  var Fangtx_previewImg = document.getElementById('Fangtx_previewImg');
  var Fangtx_fileName = document.getElementById('Fangtx_fileName');
  var Fangtx_fileInfo = document.getElementById('Fangtx_fileInfo');
  var Fangtx_changeFileBtn = document.getElementById('Fangtx_changeFileBtn');
  var Fangtx_imageHint = document.getElementById('Fangtx_imageHint');
  var Fangtx_imageBtn = document.getElementById('Fangtx_imageBtn');
  var Fangtx_status = document.getElementById('Fangtx_status');
  var Fangtx_empty = document.getElementById('Fangtx_empty');
  var Fangtx_result = document.getElementById('Fangtx_result');
  var Fangtx_overview = document.getElementById('Fangtx_overview');
  var Fangtx_aspects = document.getElementById('Fangtx_aspects');
  var Fangtx_entities = document.getElementById('Fangtx_entities');
  var Fangtx_keywords = document.getElementById('Fangtx_keywords');
  var Fangtx_suggestions = document.getElementById('Fangtx_suggestions');
  var Fangtx_visionCard = document.getElementById('Fangtx_visionCard');
  var Fangtx_visionInfo = document.getElementById('Fangtx_visionInfo');
  var Fangtx_rawToggle = document.getElementById('Fangtx_rawToggle');
  var Fangtx_rawBox = document.getElementById('Fangtx_rawBox');

  var Fangtx_sentimentText = {
    positive: '正面',
    negative: '负面',
    neutral: '中性',
    mixed: '混合'
  };
  var Fangtx_intentText = {
    praise: '表扬',
    complaint: '投诉',
    suggestion: '建议',
    question: '咨询',
    other: '其他'
  };

  function Fangtx_setStatus(Fangtx_text, Fangtx_isError) {
    Fangtx_status.textContent = Fangtx_text;
    Fangtx_status.style.color = Fangtx_isError ? 'var(--Fangtx_err)' : 'var(--Fangtx_textSub)';
  }

  function Fangtx_setBusy(Fangtx_busy) {
    Fangtx_isSending = Fangtx_busy;
    Fangtx_extractBtn.disabled = Fangtx_busy;
    Fangtx_imageBtn.disabled = Fangtx_busy || !Fangtx_imageData;
  }

  function Fangtx_switchMode(Fangtx_mode) {
    Fangtx_currentMode = Fangtx_mode;
    var Fangtx_isText = Fangtx_mode === 'text';

    Fangtx_tabText.classList.toggle('Fangtx_tabActive', Fangtx_isText);
    Fangtx_tabImage.classList.toggle('Fangtx_tabActive', !Fangtx_isText);
    Fangtx_tabText.setAttribute('aria-selected', String(Fangtx_isText));
    Fangtx_tabImage.setAttribute('aria-selected', String(!Fangtx_isText));
    Fangtx_panelText.classList.toggle('Fangtx_hidden', !Fangtx_isText);
    Fangtx_panelImage.classList.toggle('Fangtx_hidden', Fangtx_isText);
    Fangtx_setStatus(Fangtx_isText ? '文本模式 · 等待输入…' : '图像模式 · 等待上传图片…', false);
  }

  function Fangtx_createEl(Fangtx_tag, Fangtx_className, Fangtx_text) {
    var Fangtx_el = document.createElement(Fangtx_tag);
    if (Fangtx_className) Fangtx_el.className = Fangtx_className;
    if (Fangtx_text !== undefined && Fangtx_text !== null) Fangtx_el.textContent = Fangtx_text;
    return Fangtx_el;
  }

  function Fangtx_sentimentClass(Fangtx_sentiment) {
    return 'Fangtx_sentiment' + Fangtx_sentiment.charAt(0).toUpperCase() + Fangtx_sentiment.slice(1);
  }

  function Fangtx_renderMetric(Fangtx_label, Fangtx_value, Fangtx_valueClass) {
    var Fangtx_metric = Fangtx_createEl('div', 'Fangtx_metric');
    Fangtx_metric.appendChild(Fangtx_createEl('span', 'Fangtx_metricLabel', Fangtx_label));
    Fangtx_metric.appendChild(Fangtx_createEl('strong', 'Fangtx_metricValue ' + (Fangtx_valueClass || ''), Fangtx_value));
    return Fangtx_metric;
  }

  function Fangtx_renderResult(Fangtx_data) {
    var Fangtx_resultData = Fangtx_data.result || {};
    var Fangtx_overall = Fangtx_resultData.overall || {};
    var Fangtx_sentiment = Fangtx_overall.sentiment || 'neutral';

    Fangtx_empty.classList.add('Fangtx_hidden');
    Fangtx_result.classList.remove('Fangtx_hidden');

    Fangtx_overview.innerHTML = '';
    Fangtx_overview.appendChild(Fangtx_renderMetric('整体情感',
      Fangtx_sentimentText[Fangtx_sentiment] || Fangtx_sentiment, Fangtx_sentimentClass(Fangtx_sentiment)));
    Fangtx_overview.appendChild(Fangtx_renderMetric('情感得分', Number(Fangtx_overall.score || 0).toFixed(2)));
    Fangtx_overview.appendChild(Fangtx_renderMetric('置信度', Number(Fangtx_overall.confidence || 0).toFixed(2)));
    Fangtx_overview.appendChild(Fangtx_renderMetric('用户意图', Fangtx_intentText[Fangtx_resultData.intent] || Fangtx_resultData.intent || '其他'));

    var Fangtx_summary = Fangtx_createEl('div', 'Fangtx_summaryBox');
    Fangtx_summary.appendChild(Fangtx_createEl('span', 'Fangtx_metricLabel', '整体摘要'));
    Fangtx_summary.appendChild(Fangtx_createEl('div', '', Fangtx_overall.summary || '模型未返回摘要'));
    Fangtx_overview.appendChild(Fangtx_summary);

    Fangtx_aspects.innerHTML = '';
    var Fangtx_aspectList = Fangtx_resultData.aspects || [];
    if (Fangtx_aspectList.length === 0) {
      Fangtx_aspects.appendChild(Fangtx_createEl('div', 'Fangtx_hint', '未抽取到方面情感'));
    } else {
      Fangtx_aspectList.forEach(function (Fangtx_item) {
        var Fangtx_box = Fangtx_createEl('div', 'Fangtx_aspectItem Fangtx_aspect' +
          (Fangtx_item.sentiment || 'neutral').charAt(0).toUpperCase() + (Fangtx_item.sentiment || 'neutral').slice(1));
        var Fangtx_top = Fangtx_createEl('div', 'Fangtx_aspectTop');
        Fangtx_top.appendChild(Fangtx_createEl('strong', '', Fangtx_item.target || '未命名方面'));
        Fangtx_top.appendChild(Fangtx_createEl('span', 'Fangtx_hint',
          (Fangtx_sentimentText[Fangtx_item.sentiment] || Fangtx_item.sentiment || '中性') + ' · ' +
          Number(Fangtx_item.score || 0).toFixed(2)));
        Fangtx_box.appendChild(Fangtx_top);
        Fangtx_box.appendChild(Fangtx_createEl('div', 'Fangtx_aspectEvidence',
          (Fangtx_item.category ? '[' + Fangtx_item.category + '] ' : '') + (Fangtx_item.evidence || '')));
        Fangtx_aspects.appendChild(Fangtx_box);
      });
    }

    Fangtx_entities.innerHTML = '';
    var Fangtx_entityList = Fangtx_resultData.entities || [];
    if (Fangtx_entityList.length === 0) {
      Fangtx_entities.appendChild(Fangtx_createEl('div', 'Fangtx_hint', '未抽取到实体'));
    } else {
      Fangtx_entityList.forEach(function (Fangtx_item) {
        Fangtx_entities.appendChild(Fangtx_createEl('span', 'Fangtx_chip',
          Fangtx_item.name + '（' + Fangtx_item.type + ' ×' + Fangtx_item.mentions + '）'));
      });
    }

    Fangtx_keywords.innerHTML = '';
    var Fangtx_keywordList = Fangtx_resultData.keywords || [];
    if (Fangtx_keywordList.length === 0) {
      Fangtx_keywords.appendChild(Fangtx_createEl('div', 'Fangtx_hint', '未抽取到关键词'));
    } else {
      Fangtx_keywordList.forEach(function (Fangtx_item) {
        Fangtx_keywords.appendChild(Fangtx_createEl('span', 'Fangtx_chip', Fangtx_item));
      });
    }

    Fangtx_suggestions.innerHTML = '';
    var Fangtx_suggestionList = Fangtx_resultData.suggestions || [];
    Fangtx_suggestionList.forEach(function (Fangtx_item) {
      Fangtx_suggestions.appendChild(Fangtx_createEl('li', '', Fangtx_item));
    });

    Fangtx_visionCard.classList.add('Fangtx_hidden');
    var Fangtx_vision = Fangtx_data.imageRecognition;
    if (Fangtx_vision) {
      Fangtx_visionCard.classList.remove('Fangtx_hidden');
      Fangtx_visionInfo.innerHTML = '';
      Fangtx_visionInfo.appendChild(Fangtx_createEl('div', '', '描述：' + (Fangtx_vision.description || '无')));
      Fangtx_visionInfo.appendChild(Fangtx_createEl('div', '', '场景：' + (Fangtx_vision.scene || '其他')));

      var Fangtx_objects = Fangtx_vision.objects || [];
      var Fangtx_objectChips = Fangtx_createEl('div', 'Fangtx_chips');
      Fangtx_objects.forEach(function (Fangtx_item) {
        Fangtx_objectChips.appendChild(Fangtx_createEl('span', 'Fangtx_chip',
          Fangtx_item.name + '（' + Fangtx_item.category + ' ' + Number(Fangtx_item.confidence || 0).toFixed(2) + '）'));
      });
      Fangtx_visionInfo.appendChild(Fangtx_createEl('div', 'Fangtx_metricLabel', '识别到的物体'));
      Fangtx_visionInfo.appendChild(Fangtx_objectChips);
      Fangtx_visionInfo.appendChild(Fangtx_createEl('div', 'Fangtx_metricLabel', 'OCR 文字'));
      Fangtx_visionInfo.appendChild(Fangtx_createEl('div', 'Fangtx_visionText', Fangtx_vision.text || '图片中未识别到文字'));
    }

    Fangtx_rawBox.textContent = JSON.stringify(Fangtx_data, null, 2);
  }

  function Fangtx_handleResponse(Fangtx_data) {
    console.log('========== [Fangtx][Harness] 从后端接收到的数据 ==========');
    console.log(JSON.stringify(Fangtx_data, null, 2));
    console.log('============================================================');

    if (Fangtx_data.code === 0) {
      Fangtx_renderResult(Fangtx_data.data);
      Fangtx_setStatus('完成（' + new Date().toLocaleTimeString() + '）', false);
    } else {
      console.error('[Fangtx][Harness] 服务器返回错误:', Fangtx_data.msg);
      Fangtx_setStatus('请求失败：' + Fangtx_data.msg, true);
    }
  }

  function Fangtx_handleError(Fangtx_error) {
    console.error('========== [Fangtx][Harness] 请求异常 ==========');
    console.error(Fangtx_error);
    Fangtx_setStatus('网络异常：' + Fangtx_error.message, true);
  }

  function Fangtx_extractText() {
    if (Fangtx_isSending) return;
    var Fangtx_text = Fangtx_textInput.value.trim();
    if (!Fangtx_text) {
      console.warn('[Fangtx][Harness] 评论文本为空，未发送');
      Fangtx_setStatus('请输入评论文本', true);
      return;
    }

    var Fangtx_body = { text: Fangtx_text };
    console.log('========== [Fangtx][Harness] 发送给后端的数据（文本抽取）==========');
    console.log('请求地址:', Fangtx_apiUrl('/api/harness/extract'));
    console.log('请求方法: POST');
    console.log('请求体:', JSON.stringify(Fangtx_body, null, 2));
    console.log('============================================================');

    Fangtx_setBusy(true);
    Fangtx_setStatus('正在结构化抽取…', false);
    fetch(Fangtx_apiUrl('/api/harness/extract'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Fangtx_body)
    })
      .then(function (Fangtx_response) { return Fangtx_response.json(); })
      .then(Fangtx_handleResponse)
      .catch(Fangtx_handleError)
      .finally(function () { Fangtx_setBusy(false); });
  }

  function Fangtx_recognizeImage() {
    if (Fangtx_isSending || !Fangtx_imageData) return;

    var Fangtx_body = {
      image: Fangtx_imageData,
      fileName: Fangtx_imageMeta.fileName,
      mimeType: Fangtx_imageMeta.mimeType,
      size: Fangtx_imageMeta.size
    };
    console.log('========== [Fangtx][Harness] 发送给后端的数据（图像识别）==========');
    console.log('请求地址:', Fangtx_apiUrl('/api/harness/image'));
    console.log('请求方法: POST');
    console.log('文件信息:', JSON.stringify({
      fileName: Fangtx_body.fileName,
      mimeType: Fangtx_body.mimeType,
      size: Fangtx_body.size,
      dataUrlPrefix: Fangtx_imageData.slice(0, 40)
    }, null, 2));
    console.log('============================================================');

    Fangtx_setBusy(true);
    Fangtx_setStatus('正在识别图片并抽取…', false);
    fetch(Fangtx_apiUrl('/api/harness/image'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Fangtx_body)
    })
      .then(function (Fangtx_response) { return Fangtx_response.json(); })
      .then(Fangtx_handleResponse)
      .catch(Fangtx_handleError)
      .finally(function () { Fangtx_setBusy(false); });
  }

  function Fangtx_handleFile(Fangtx_file) {
    if (!Fangtx_file) return;
    if (!/^image\/(png|jpeg|webp|gif)$/.test(Fangtx_file.type)) {
      console.error('[Fangtx][Harness] 不支持的图片格式:', Fangtx_file.type);
      Fangtx_setStatus('请选择 PNG / JPEG / WebP / GIF 图片', true);
      return;
    }
    if (Fangtx_file.size > 4 * 1024 * 1024) {
      console.error('[Fangtx][Harness] 图片过大:', Fangtx_file.size);
      Fangtx_setStatus('图片不能超过 4MB', true);
      return;
    }

    var Fangtx_reader = new FileReader();
    Fangtx_reader.onload = function () {
      Fangtx_imageData = Fangtx_reader.result;
      Fangtx_imageMeta = {
        fileName: Fangtx_file.name,
        mimeType: Fangtx_file.type,
        size: Fangtx_file.size
      };
      Fangtx_previewImg.src = Fangtx_imageData;
      Fangtx_fileName.textContent = Fangtx_file.name;
      Fangtx_fileInfo.textContent = (Fangtx_file.size / 1024).toFixed(1) + ' KB · ' + Fangtx_file.type;
      Fangtx_uploadArea.classList.add('Fangtx_hidden');
      Fangtx_previewBox.classList.remove('Fangtx_hidden');
      Fangtx_imageHint.textContent = '图片已就绪，可开始识别';
      Fangtx_imageBtn.disabled = Fangtx_isSending;
      Fangtx_setStatus('图片已就绪 · 等待识别', false);
      console.log('[Fangtx][Harness] 已选择图片:', Fangtx_imageMeta);
    };
    Fangtx_reader.onerror = function () {
      console.error('[Fangtx][Harness] 图片读取失败');
      Fangtx_setStatus('图片读取失败，请重试', true);
    };
    Fangtx_reader.readAsDataURL(Fangtx_file);
  }

  Fangtx_tabText.addEventListener('click', function () { Fangtx_switchMode('text'); });
  Fangtx_tabImage.addEventListener('click', function () { Fangtx_switchMode('image'); });

  Fangtx_sampleBtn.addEventListener('click', function () {
    Fangtx_textInput.value = Fangtx_sampleText;
    console.log('[Fangtx][Harness] 已填入示例评论');
    Fangtx_textInput.focus();
  });

  Fangtx_extractBtn.addEventListener('click', Fangtx_extractText);
  Fangtx_imageBtn.addEventListener('click', Fangtx_recognizeImage);

  Fangtx_fileInput.addEventListener('change', function (Fangtx_event) {
    Fangtx_handleFile(Fangtx_event.target.files && Fangtx_event.target.files[0]);
  });

  Fangtx_changeFileBtn.addEventListener('click', function () {
    Fangtx_fileInput.value = '';
    Fangtx_fileInput.click();
  });

  Fangtx_rawToggle.addEventListener('click', function () {
    var Fangtx_expanded = Fangtx_rawToggle.getAttribute('aria-expanded') === 'true';
    Fangtx_rawToggle.setAttribute('aria-expanded', String(!Fangtx_expanded));
    Fangtx_rawBox.classList.toggle('Fangtx_hidden', Fangtx_expanded);
    Fangtx_rawToggle.textContent = Fangtx_expanded ? '查看原始 JSON ▾' : '收起原始 JSON ▴';
  });

  console.log('[Fangtx][Harness] Harness Engineering 页面已加载');
})();
