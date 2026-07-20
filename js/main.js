// ============================================
// 卷中阁 - 主交互脚本
// ============================================

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initSearch();
  initBackToTop();
  initSmoothScroll();
  renderHomePage();
});

// --- Theme ---
function initTheme() {
  const saved = localStorage.getItem("theme") || "light";
  document.documentElement.setAttribute("data-theme", saved);
  const btn = document.querySelector(".theme-toggle");
  if (btn) {
    btn.textContent = saved === "dark" ? "☀️" : "🌙";
    btn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
      btn.textContent = next === "dark" ? "☀️" : "🌙";
    });
  }
}

// --- Search ---
function initSearch() {
  const input = document.querySelector(".search-box input");
  const btn = document.querySelector(".search-box button");
  if (!input || !btn) return;

  const doSearch = () => {
    const q = input.value.trim();
    if (q) {
      const results = NOVELS.filter(n =>
        n.title.includes(q) || n.author.includes(q) || n.tags.some(t => t.includes(q))
      );
      showSearchResults(results, q);
    }
  };

  btn.addEventListener("click", doSearch);
  input.addEventListener("keydown", e => { if (e.key === "Enter") doSearch(); });
}

function showSearchResults(results, query) {
  const grid = document.getElementById("search-results-grid");
  const container = document.getElementById("search-results");
  const count = document.getElementById("search-count");
  if (!grid || !container) return;

  if (count) count.textContent = `找到 ${results.length} 本与 "${query}" 相关的小说`;
  grid.innerHTML = results.length > 0
    ? results.map(n => renderNovelCard(n)).join("")
    : `<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:40px;">未找到相关小说，试试其他关键词吧~</p>`;
  container.style.display = "block";
  container.scrollIntoView({ behavior: "smooth" });
}

// --- Back to Top ---
function initBackToTop() {
  const btn = document.querySelector(".back-top");
  if (!btn) return;

  window.addEventListener("scroll", () => {
    btn.classList.toggle("visible", window.scrollY > 500);
  });

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// --- Smooth Scroll ---
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener("click", e => {
      const target = document.querySelector(a.getAttribute("href"));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });
}

// --- Render Home ---
function renderHomePage() {
  renderHotRecommend();
  renderCategorySection();
  renderRankingSection();
  renderLatestUpdates();
}

// --- Novel Card ---
function renderNovelCard(novel, showRank) {
  const rank = novel.rank || 0;
  let rankBadge = "";
  if (showRank && rank <= 3) {
    const cls = rank === 1 ? "gold" : rank === 2 ? "silver" : "bronze";
    rankBadge = `<div class="rank-badge ${cls}">${rank}</div>`;
  }
  return `
    <div class="novel-card" onclick="goToDetail(${novel.id})">
      <div class="cover-wrap">
        <img src="${novel.cover}" alt="${novel.title}" loading="lazy" onerror="this.style.background='linear-gradient(135deg, var(--primary-light), var(--accent))'; this.style.display='flex'; this.style.alignItems='center'; this.style.justifyContent='center'; this.style.color='white'; this.style.fontSize='20px'; this.alt='${novel.title.charAt(0)}';">
        ${rankBadge}
      </div>
      <div class="info">
        <h4>${novel.title}</h4>
        <div class="author">${novel.author}</div>
        <div class="meta">
          <span class="rating-star">⭐ ${novel.rating}</span>
          <span class="category-tag">${novel.category}</span>
        </div>
      </div>
    </div>
  `;
}

// --- Hot Recommend ---
function renderHotRecommend() {
  const grid = document.getElementById("hot-recommend-grid");
  if (!grid) return;
  const sorted = [...NOVELS].sort((a, b) => b.rating - a.rating).slice(0, 8);
  grid.innerHTML = sorted.map(n => renderNovelCard(n)).join("");
}

// --- Categories ---
function renderCategorySection() {
  const grid = document.getElementById("category-grid");
  if (!grid) return;
  grid.innerHTML = CATEGORIES.map(c => `
    <div class="category-card" onclick="filterByCategory('${c.name}')">
      <div class="icon">${c.icon}</div>
      <div class="cat-info">
        <h4>${c.name}</h4>
        <p>${c.desc} · ${c.count}本</p>
      </div>
    </div>
  `).join("");
}

function filterByCategory(cat) {
  window.location.href = `pages/category.html?cat=${encodeURIComponent(cat)}`;
}

// --- Rankings ---
function renderRankingSection() {
  const list = document.getElementById("ranking-list");
  if (!list) return;
  const ranked = [...NOVELS].sort((a, b) => b.readers - a.readers).slice(0, 10);
  ranked.forEach((n, i) => { n.rank = i + 1; });
  list.innerHTML = ranked.map(n => `
    <div class="ranking-item" onclick="goToDetail(${n.id})">
      <span class="rank ${n.rank <= 3 ? 'top' : ''}">${n.rank <= 3 ? ['🥇','🥈','🥉'][n.rank-1] : n.rank}</span>
      <img src="${n.cover}" alt="${n.title}" loading="lazy" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2248%22 height=%2264%22><rect fill=%22%23c0392b%22 width=%2248%22 height=%2264%22 rx=%224%22/><text x=%2224%22 y=%2238%22 text-anchor=%22middle%22 fill=%22white%22 font-size=%2216%22>${n.title.charAt(0)}</text></svg>'">
      <div class="rk-info">
        <h4>${n.title}</h4>
        <div class="author">${n.author} · ${n.category}</div>
      </div>
      <div class="rk-meta">
        <div class="hot">🔥 ${n.readers}</div>
        <div>⭐ ${n.rating}</div>
      </div>
    </div>
  `).join("");
}

// --- Latest Updates ---
function renderLatestUpdates() {
  const grid = document.getElementById("latest-grid");
  if (!grid) return;
  const latest = [...NOVELS].sort((a, b) => new Date(b.updateTime) - new Date(a.updateTime)).slice(0, 8);
  grid.innerHTML = latest.map(n => renderNovelCard(n)).join("");
}

// --- Detail Page ---
function goToDetail(id) {
  window.location.href = `pages/detail.html?id=${id}`;
}

function renderDetailPage() {
  const params = new URLSearchParams(window.location.search);
  const id = parseInt(params.get("id"));
  const novel = NOVELS.find(n => n.id === id);
  if (!novel) { document.body.innerHTML = "<h2 style='text-align:center;padding:60px;'>未找到该小说</h2>"; return; }

  document.title = `${novel.title} - 卷中阁`;
  document.getElementById("detail-cover").innerHTML = `<img src="${novel.cover}" alt="${novel.title}" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22260%22 height=%22347%22><rect fill=%22%23c0392b%22 width=%22260%22 height=%22347%22 rx=%2212%22/><text x=%22130%22 y=%22180%22 text-anchor=%22middle%22 fill=%22white%22 font-size=%2240%22>${novel.title.charAt(0)}</text></svg>'">`;
  document.getElementById("detail-title").textContent = novel.title;
  document.getElementById("detail-author").innerHTML = `<span>${novel.author}</span> 著`;
  document.getElementById("detail-tags").innerHTML = novel.tags.map(t => `<span>${t}</span>`).join("");
  document.getElementById("detail-rating").textContent = `⭐ ${novel.rating}`;
  document.getElementById("detail-readers").textContent = `👁 ${novel.readers}`;
  document.getElementById("detail-status").textContent = novel.status;
  document.getElementById("detail-words").textContent = novel.wordCount;
  document.getElementById("detail-summary").textContent = novel.summary;

  // Related novels
  const related = NOVELS.filter(n => n.category === novel.category && n.id !== novel.id).slice(0, 6);
  const relGrid = document.getElementById("related-grid");
  if (relGrid) relGrid.innerHTML = related.map(n => renderNovelCard(n)).join("");
}

// --- Category Page ---
function renderCategoryPage() {
  const params = new URLSearchParams(window.location.search);
  const cat = params.get("cat");
  const grid = document.getElementById("category-novels-grid");
  if (!grid) return;

  // Render category tabs
  const tabs = document.getElementById("category-tabs");
  if (tabs) {
    tabs.innerHTML = CATEGORIES.map(c =>
      `<button class="tab-btn ${c.name === cat ? 'active' : ''}" onclick="filterByCategory('${c.name}')">${c.icon} ${c.name}</button>`
    ).join("");
  }

  const filtered = cat ? NOVELS.filter(n => n.category === cat) : NOVELS;
  document.title = cat ? `${cat}小说 - 卷中阁` : "全部分类 - 卷中阁";
  const title = document.getElementById("category-title");
  if (title) title.textContent = cat ? `${cat}小说` : "全部小说";

  grid.innerHTML = filtered.map(n => renderNovelCard(n)).join("");

  // Sort
  const sort = document.getElementById("category-sort");
  if (sort) {
    sort.addEventListener("change", () => {
      const val = sort.value;
      let sorted = [...filtered];
      if (val === "rating") sorted.sort((a, b) => b.rating - a.rating);
      else if (val === "popular") sorted.sort((a, b) => b.readers - a.readers);
      else if (val === "newest") sorted.sort((a, b) => new Date(b.updateTime) - new Date(a.updateTime));
      grid.innerHTML = sorted.map(n => renderNovelCard(n)).join("");
    });
  }
}

// --- Ranking Page ---
function renderRankingPage() {
  const list = document.getElementById("ranking-full-list");
  if (!list) return;

  const tabs = document.getElementById("ranking-tabs");
  let sortKey = "readers";

  const render = () => {
    const sorted = [...NOVELS].sort((a, b) => {
      if (sortKey === "readers") return b.readers - a.readers;
      if (sortKey === "rating") return b.rating - a.rating;
      if (sortKey === "newest") return new Date(b.updateTime) - new Date(a.updateTime);
      return 0;
    }).slice(0, 20);

    list.innerHTML = sorted.map((n, i) => `
      <div class="ranking-item" onclick="goToDetail(${n.id})">
        <span class="rank ${i < 3 ? 'top' : ''}">${i + 1}</span>
        <img src="${n.cover}" alt="${n.title}" loading="lazy">
        <div class="rk-info">
          <h4>${n.title}</h4>
          <div class="author">${n.author} · ${n.category} · ${n.status}</div>
        </div>
        <div class="rk-meta">
          <div class="hot">🔥 ${n.readers}</div>
          <div>⭐ ${n.rating}</div>
        </div>
      </div>
    `).join("");

    if (tabs) {
      tabs.innerHTML = [
        { key: "readers", label: "🔥 人气榜" },
        { key: "rating", label: "⭐ 评分榜" },
        { key: "newest", label: "🆕 最新更新" }
      ].map(t => `<button class="tab-btn ${sortKey === t.key ? 'active' : ''}" onclick="setRankSort('${t.key}')">${t.label}</button>`).join("");
    }
  };

  render();

  window.setRankSort = (key) => { sortKey = key; render(); };
}

// Auto-init based on page
if (document.getElementById("detail-cover")) renderDetailPage();
if (document.getElementById("category-tabs")) renderCategoryPage();
if (document.getElementById("ranking-full-list")) renderRankingPage();
