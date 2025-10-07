// js/s10.js — Scene 10/11 interaction & narrative sealing
(function (global) {
  'use strict';

  const API_BASE_DEFAULT = 'http://localhost:3001';
  const PIPELINE_PATH = '/api/pipeline/run';
  const OSAURUS_PATH = '/api/osaurus/chat';
  const TIMEOUT_MS = 45000;

  const state = {
    textarea: null,
    article: null,
    signBtn: null,
    sealedEl: null,
    generating: false,
    signHandler: null,
    articleKeyHandler: null
  };

  function getApiBase() {
    const base = global.API_BASE || API_BASE_DEFAULT;
    return (base || API_BASE_DEFAULT).replace(/\/$/, '');
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function ensureArticle() {
    const source = state.textarea || document.getElementById('narrativeInput');
    if (!source) return null;
    state.textarea = source;

    if (state.article) return state.article;

    const article = document.createElement('div');
    article.id = 'article';

    // carry across any styling hooks from the textarea
    const classes = (source.className || '').split(/\s+/).filter(Boolean);
    if (!classes.includes('text-box')) classes.push('text-box');
    classes.push('narrative-article');
    article.className = classes.join(' ');
    article.setAttribute('aria-label', 'Editable narrative sections');
    article.setAttribute('role', 'textbox');
    article.setAttribute('aria-multiline', 'true');

    renderFromSourceText(article, source.value || '');

    source.setAttribute('aria-hidden', 'true');
    source.hidden = true;
    source.style.display = 'none';
    source.insertAdjacentElement('afterend', article);

    state.article = article;
    return article;
  }

  function renderFromSourceText(article, raw) {
    article.textContent = '';
    if (!raw) return;

    const re = /\[\[(.+?)\]\]/gs;
    let lastIndex = 0;
    let match;

    const pushText = (snippet) => {
      if (!snippet) return;
      article.appendChild(document.createTextNode(snippet));
    };

    while ((match = re.exec(raw)) !== null) {
      pushText(raw.slice(lastIndex, match.index));

      const editableSpan = document.createElement('span');
      editableSpan.className = 'contract';
      editableSpan.setAttribute('contenteditable', 'true');
      editableSpan.setAttribute('role', 'textbox');
      editableSpan.setAttribute('aria-label', 'Editable narrative fragment');
      editableSpan.spellcheck = false;
      editableSpan.textContent = match[1];
      article.appendChild(editableSpan);

      lastIndex = re.lastIndex;
    }

    pushText(raw.slice(lastIndex));
  }

  function rebuildPromptFromArticle() {
    if (!state.article) return state.textarea?.value || '';

    const walker = document.createTreeWalker(state.article, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    const pieces = [];
    let node = walker.currentNode;

    while ((node = walker.nextNode())) {
      if (node.nodeType === Node.TEXT_NODE) {
        pieces.push(node.textContent || '');
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'BR') {
        pieces.push('\n');
      }
    }

    return pieces.join('').replace(/\r\n/g, '\n');
  }

  function gatherContractPhrases() {
    if (!state.article) return [];
    const phrases = new Set();
    state.article.querySelectorAll('.contract').forEach((span) => {
      const value = (span.textContent || '').trim();
      if (value) phrases.add(value);
    });
    return Array.from(phrases).sort((a, b) => b.length - a.length);
  }

  function highlightContractsInText(text, phrases) {
    if (!text) return '';
    const safe = String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    let highlighted = safe;
    phrases.forEach((phrase) => {
      if (!phrase) return;
      const token = escapeRegExp(phrase);
      const re = new RegExp(token, 'gi');
      highlighted = highlighted.replace(re, (match) => `<span class="highlight-red">${match}</span>`);
    });

    return highlighted.replace(/\n/g, '<br/>');
  }

  function setSealedContentFromText(mainText, phrases) {
    if (!state.sealedEl) return;
    state.sealedEl.innerHTML = `<div class="sealed-content">${highlightContractsInText(mainText, phrases)}</div>`;
  }

  function disableSignButton() {
    if (!state.signBtn) return;
    state.signBtn.classList.add('disabled');
    state.signBtn.style.pointerEvents = 'none';
    const label = state.signBtn.querySelector('.seal-text');
    if (label) {
      label.dataset.originalText = label.textContent;
      label.textContent = 'GENERATING...';
    }
  }

  function enableSignButton() {
    if (!state.signBtn) return;
    state.signBtn.classList.remove('disabled');
    state.signBtn.style.pointerEvents = '';
    const label = state.signBtn.querySelector('.seal-text');
    if (label) {
      label.textContent = label.dataset.originalText || 'SIGN';
    }
  }

  async function fetchWithTimeout(url, options = {}, timeoutMs = TIMEOUT_MS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(timer);
      const text = await response.text();
      let parsed = null;
      try {
        parsed = JSON.parse(text);
      } catch (err) {
        parsed = null;
      }
      return { ok: response.ok, status: response.status, json: parsed, text };
    } catch (error) {
      clearTimeout(timer);
      throw error;
    }
  }

  function extractGeneratedText(payload, fallback) {
    if (!payload) return fallback || '';
    if (typeof payload === 'string') return payload;

    const candidates = [
      payload.outputPreview,
      payload.output,
      payload.result,
      payload.text,
      payload.generated_text,
      payload.generated,
      payload?.choices?.[0]?.message?.content,
      payload?.choices?.[0]?.text,
      payload?.choices?.[0]?.delta?.content,
      payload?.result?.output,
      payload?.result?.text
    ];

    for (const candidate of candidates) {
      if (candidate && typeof candidate === 'string' && candidate.trim()) {
        return candidate;
      }
    }

    if (Array.isArray(payload.outputs) && payload.outputs[0]) {
      const first = payload.outputs[0];
      if (typeof first === 'string' && first.trim()) return first;
      if (typeof first?.text === 'string' && first.text.trim()) return first.text;
      if (typeof first?.content === 'string' && first.content.trim()) return first.content;
    }

    return fallback || '';
  }

  function mergePromptWithGenerated(prompt, generated) {
    const cleanGenerated = (generated || '').trim();
    return cleanGenerated || (prompt || '').trim();
  }

  function postJson(path, body) {
    const url = getApiBase() + path;
    return fetchWithTimeout(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }, TIMEOUT_MS);
  }

  function callPipeline(prompt, contractHint) {
    return postJson(PIPELINE_PATH, {
      prompt,
      k: 3,
      contractHint: contractHint.join(' ||| ')
    });
  }

  function callFallback(prompt) {
    return postJson(OSAURUS_PATH, {
      prompt,
      contextDocs: []
    });
  }

  async function handleSignActivation(event) {
    if (event) event.preventDefault?.();
    if (state.generating) return;

    ensureArticle();

    const prompt = rebuildPromptFromArticle().trim();
    const phrases = gatherContractPhrases();

    if (!prompt) {
      if (state.sealedEl) state.sealedEl.textContent = '請先編輯紅色文字後再簽署。';
      return;
    }

    state.generating = true;
    disableSignButton();
    state.signBtn?.classList.add('stamp-anim');
    setTimeout(() => state.signBtn?.classList.remove('stamp-anim'), 350);

    if (state.sealedEl) state.sealedEl.textContent = '生成中…';

    try {
      const pipeline = await callPipeline(prompt, phrases);
      if (!pipeline.ok) {
        throw new Error(`pipeline HTTP ${pipeline.status}`);
      }
      const generated = extractGeneratedText(pipeline.json || pipeline.text, prompt);
      const finalText = mergePromptWithGenerated(prompt, generated);
      setSealedContentFromText(finalText, phrases);
      global.showScene?.(11);
      return;
    } catch (pipelineError) {
      console.warn('[scene10] pipeline failed, fallback to LLM only', pipelineError);
      try {
        const fallback = await callFallback(prompt);
        if (!fallback.ok) {
          throw new Error(`fallback HTTP ${fallback.status}`);
        }
        const generated = extractGeneratedText(fallback.json || fallback.text, prompt);
        const finalText = mergePromptWithGenerated(prompt, generated);
        setSealedContentFromText(finalText, phrases);
        global.showScene?.(11);
        return;
      } catch (fallbackError) {
        console.error('[scene10] fallback failed', fallbackError);
        setSealedContentFromText(prompt, phrases);
        global.showScene?.(11);
      }
    } finally {
      enableSignButton();
      state.generating = false;
    }
  }

  function bindEvents() {
    if (state.signBtn) {
      state.signHandler = handleSignActivation;
      state.signBtn.addEventListener('click', state.signHandler, { passive: false });
    }

    if (state.article) {
      state.articleKeyHandler = (evt) => {
        if ((evt.ctrlKey || evt.metaKey) && evt.key === 'Enter') {
          handleSignActivation(evt);
        }
      };
      state.article.addEventListener('keydown', state.articleKeyHandler);
    }
  }

  function unbindEvents() {
    if (state.signBtn && state.signHandler) {
      state.signBtn.removeEventListener('click', state.signHandler);
    }
    if (state.article && state.articleKeyHandler) {
      state.article.removeEventListener('keydown', state.articleKeyHandler);
    }
    state.signHandler = null;
    state.articleKeyHandler = null;
  }

  function init() {
    state.textarea = document.getElementById('narrativeInput');
    state.signBtn = document.getElementById('signBtn');
    state.sealedEl = document.getElementById('sealedText');

    if (!state.textarea) {
      console.warn('[scene10] narrativeInput textarea not found.');
      return;
    }

    ensureArticle();
    bindEvents();
  }

  function destroy() {
    unbindEvents();
    state.generating = false;
  }

  function showExitConfirm() {
    if (confirm('Are you sure you want to exit the session?')) {
      global.showScene?.(1);
    }
  }

  global.S10 = { showExitConfirm };
  global.showExitConfirm = showExitConfirm;

  global.Scenes = global.Scenes || {};
  global.Scenes.scene10 = {
    init,
    destroy,
    createNarrativeAndUpdateScene11: handleSignActivation
  };

  document.addEventListener('DOMContentLoaded', () => {
    ensureArticle();
    const scene10El = document.getElementById('scene10');
    if (scene10El && scene10El.classList.contains('active')) {
      init();
    }
  });

})(window);
