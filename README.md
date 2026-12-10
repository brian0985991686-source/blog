# 林宥辰的部落格

個人部落格，記錄程式、專案與學習心得。純靜態網站（HTML / CSS / JavaScript + Markdown 文章），以 GitHub Pages 發佈。

線上網址：https://brian0985991686-source.github.io/blog/

## 檔案結構

```
blog/
├── index.html          # 首頁：文章列表、搜尋、標籤篩選
├── post.html           # 文章頁：讀取 Markdown 並渲染
├── about.html          # 關於我
├── assets/
│   ├── style.css       # 樣式（含深色模式）
│   └── blog.js         # 列表/文章載入邏輯
└── posts/
    ├── index.json      # 文章清單（標題、日期、標籤、摘要）
    └── *.md            # 文章內容（Markdown）
```

## 如何新增一篇文章

1. 在 `posts/` 新增一個 Markdown 檔案，例如 `posts/my-new-post.md`，用 Markdown 寫內容。
2. 在 `posts/index.json` 加一筆資料：

```json
{
  "slug": "my-new-post",
  "title": "文章標題",
  "date": "2026-12-10",
  "tags": ["專案紀錄"],
  "summary": "一兩句話的摘要，會顯示在列表上。"
}
```

3. 更新 RSS 與 sitemap：`python3 tools/build_feed.py`
4. commit 並 push 到 `main`，GitHub Pages 會在幾分鐘內自動更新。

注意：`slug` 要和 Markdown 檔名一致（不含 `.md`），`date` 格式為 `YYYY-MM-DD`，列表會依日期由新到舊排序。

## 本地預覽

文章是透過 `fetch` 載入的，直接用 `file://` 開啟會被瀏覽器擋下。在專案目錄跑一個簡單的伺服器即可：

```bash
python3 -m http.server 8000
# 開啟 http://localhost:8000
```

## 部署

GitHub Pages 設定：Settings → Pages → Source 選「Deploy from a branch」，Branch `main`、Folder `/ (root)`。push 後自動部署。
