const Blog = (() => {
  function initTheme() {
    const saved = localStorage.getItem('blog-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('themeToggle');
    if (btn) {
      btn.textContent = theme === 'dark' ? '☀️' : '🌙';
      btn.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('blog-theme', next);
        btn.textContent = next === 'dark' ? '☀️' : '🌙';
      });
    }
  }

  function initCommon() {
    initTheme();
    const y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function formatDate(iso) {
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  async function loadManifest() {
    const res = await fetch('posts/index.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('無法載入文章列表');
    const posts = await res.json();
    return posts.sort((a, b) => b.date.localeCompare(a.date));
  }

  async function initIndex() {
    initCommon();
    const listEl = document.getElementById('postList');
    const tagEl = document.getElementById('tagFilters');
    const searchEl = document.getElementById('searchInput');
    let posts = [];
    let activeTag = '全部';
    let query = '';

    function render() {
      const filtered = posts.filter((p) => {
        const tagOk = activeTag === '全部' || (p.tags || []).includes(activeTag);
        const q = query.trim().toLowerCase();
        const qOk = !q || (p.title + ' ' + p.summary + ' ' + (p.tags || []).join(' ')).toLowerCase().includes(q);
        return tagOk && qOk;
      });
      if (!filtered.length) {
        listEl.innerHTML = '<p class="empty">找不到符合的文章，換個關鍵字試試。</p>';
        return;
      }
      listEl.innerHTML = filtered.map((p) => `
        <article class="post-card">
          <h2><a href="post.html?slug=${encodeURIComponent(p.slug)}">${escapeHtml(p.title)}</a></h2>
          <p class="post-meta">${formatDate(p.date)}${(p.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</p>
          <p>${escapeHtml(p.summary)}</p>
        </article>`).join('');
    }

    function renderTags() {
      const tags = ['全部', ...new Set(posts.flatMap((p) => p.tags || []))];
      tagEl.innerHTML = tags.map((t) =>
        `<button type="button" class="tag-btn${t === activeTag ? ' active' : ''}" data-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`
      ).join('');
      tagEl.querySelectorAll('.tag-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeTag = btn.dataset.tag;
          renderTags();
          render();
        });
      });
    }

    try {
      posts = await loadManifest();
      renderTags();
      render();
    } catch (e) {
      listEl.innerHTML = '<p class="empty">文章列表載入失敗，請稍後再試。</p>';
    }

    if (searchEl) {
      searchEl.addEventListener('input', () => {
        query = searchEl.value;
        render();
      });
    }
  }

  async function initPost() {
    initCommon();
    const params = new URLSearchParams(location.search);
    const slug = params.get('slug');
    const titleEl = document.getElementById('postTitle');
    const dateEl = document.getElementById('postDate');
    const tagsEl = document.getElementById('postTags');
    const bodyEl = document.getElementById('postBody');

    try {
      const posts = await loadManifest();
      const meta = posts.find((p) => p.slug === slug);
      if (!meta) throw new Error('not found');
      document.title = `${meta.title} — 林宥辰的部落格`;
      titleEl.textContent = meta.title;
      dateEl.textContent = formatDate(meta.date);
      tagsEl.innerHTML = (meta.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('');
      const res = await fetch(`posts/${encodeURIComponent(slug)}.md`, { cache: 'no-cache' });
      if (!res.ok) throw new Error('無法載入文章內容');
      const md = await res.text();
      bodyEl.innerHTML = marked.parse(md);
      const readEl = document.getElementById('postReadTime');
      if (readEl) {
        const minutes = Math.max(1, Math.round(md.replace(/\s/g, '').length / 400));
        readEl.textContent = ` · 約 ${minutes} 分鐘`;
      }
      const navEl = document.getElementById('postNav');
      if (navEl) {
        const idx = posts.findIndex((p) => p.slug === slug);
        const newer = idx > 0 ? posts[idx - 1] : null;
        const older = idx >= 0 && idx < posts.length - 1 ? posts[idx + 1] : null;
        navEl.innerHTML = [
          older ? `<a class="post-nav-link" href="post.html?slug=${encodeURIComponent(older.slug)}"><span>← 上一篇</span><strong>${escapeHtml(older.title)}</strong></a>` : '<span></span>',
          newer ? `<a class="post-nav-link next" href="post.html?slug=${encodeURIComponent(newer.slug)}"><span>下一篇 →</span><strong>${escapeHtml(newer.title)}</strong></a>` : '<span></span>'
        ].join('');
      }
    } catch (e) {
      titleEl.textContent = '找不到這篇文章';
      bodyEl.innerHTML = '<p>這篇文章可能已被移除或連結有誤。<a href="./">回文章列表</a></p>';
    }
  }

  return { initIndex, initPost, initCommon };
})();
