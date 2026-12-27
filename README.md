**Live Reader / 線上閱讀網站：** https://hwandy94.github.io/tdv/

# TDV — Taiwanese Direct Version（台灣原典直譯本）

**English** | [繁體中文](#繁體中文說明)

**TDV (Taiwanese Direct Version)** is an open-source, 66-book (1,189-chapter) Traditional Chinese Bible translated directly from Ancient Hebrew, Aramaic, and Koine Greek for modern Taiwanese readers, paired with 5,629 interactive original-language notes.

## Key Highlights

- **Direct from the Original Languages:** Translated directly from Ancient Hebrew, Aramaic, and Koine Greek rather than copying older Chinese translations, delivering natural, modern Taiwanese Traditional Chinese prose without archaic phrasing.
- **Familiar Classic Verses with Original-Language Notes:** Preserves beloved, widely recognized phrasing for classic verses and idioms while attaching inline notes (original text, transliteration, literal meaning, and cultural context) so readers get both familiarity and depth.
- **Open & Easy to Patch on GitHub:** All 66 books are split into separate human-readable JSON files (`data/books/01-gen.json`–`66-rev.json`) with one-click **Edit on GitHub** / **Report Issue** links and automated PR validation (`scripts/validate.py`) for verse numbering, JSON integrity, and 1-to-1 note links.

## Special Layout & Reading Experience

- **Dual Themes (暖陽晨光 / 黑色莊嚴):** Switch between a warm sunlit light theme and a solemn dark theme with tuned reading contrast.
- **Automatic Testament Crests & Watermarks:** Old Testament books display a **Menorah & Olive Branches** crest and subtle watermark; New Testament books automatically switch to a **Classical Gold-Line Cross & Wings** crest and watermark.
- **Slide-Up Original-Language Note Drawer:** Tapping any highlighted phrase opens an interactive commentary sheet showing Hebrew/Aramaic (RTL) or Koine Greek text, transliteration, literal meaning, and cultural notes—keeping the source verse visible above the sheet with previous/next note navigation and swipe-down dismissal.
- **Adaptive Reading Modes & Section Navigator:** Toggle between **paragraph** and **verse-by-verse** layouts, adjust text size, use the collapsible **book/chapter background tabs**, and jump across sections via the floating top-right section navigator.
- **Global Search, Bookmarks & Verse Popover:** Fast full-Bible keyword search and direct reference jump (e.g., `約 3:16`), OT/NT scope filters, local chapter/verse bookmarks, and one-tap copy/share from any verse.
- **Built-in Contributor Links:** Clean **Edit on GitHub** and **Report Issue** actions sit right beneath each chapter subtitle and inside every note drawer.

### Special Masoretic Scribal & Original-Bible Layouts

TDV preserves traditional Masoretic scroll typography and classical Hebrew poetic structures across 13 landmark passages (50 sections), each with a one-click toggle between scribal layout and standard reading view:

| Passage | Layout Style | Hebrew Term | Visual & Traditional Significance |
| --- | --- | --- | --- |
| **Exodus 15:1–19** *(Song of the Sea)* | Brick-Wall / Sea-Wall | אריח על גבי לבנה | Alternating 3-column and 2-column brickwork symbolizing the parted walls of the Red Sea. |
| **Numbers 6:24–26** *(Priestly Blessing)* | 3-Tier Expanding Pyramid | ברכת כהנים | Centered 3-line expansion mirroring the Hebrew 3-, 5-, and 7-word crescendo. |
| **Numbers 10:35–36** *(Song of the Ark)* | Inverted Nun Brackets | נו״ן הפוכה | Framed before 10:35 and after 10:36 with inverted Hebrew *Nun* (Nun Hafukha) markers as a distinct liturgical unit. |
| **Deuteronomy 32:1–43** *(Song of Moses)* | Two-Column Parallel Pillars | אריח על גבי אריח | Side-by-side twin columns symbolizing heaven and earth called as two witnesses. |
| **Joshua 12:9–24** *(31 Defeated Kings)* | Two-Column Kings Ledger | אריח על גבי אריח | Canaanite kings listed on the left, vertically aligned with "one" (`אחד`) on the right. |
| **Judges 5:1–31** *(Song of Deborah)* | Brick-Wall Victory Song | אריח על גבי לבנה | Alternating brickwork layout shared with the Song of the Sea in Masoretic scrolls. |
| **2 Samuel 22:5–51** *(Song of David)* | Two-Column Parallel Pillars | אריח על גבי אריח | Parallel twin-column poetic layout matching the scribal tradition of *Ha'azinu*. |
| **Esther 9:7–9** *(Ten Sons of Haman)* | Two-Column Ten-Sons Ledger | עשרת בני המן | Vertical ten-name column paired with aligned *v'et* (`וְאֵת`) markers, traditionally read in one breath on Purim. |
| **Psalm 119:1–176** *(Great Acrostic)* | 22-Letter Octet Acrostic | א–ת · תהלים קיט | 22 stanzas of 8 verses each, every verse opening with its Hebrew letter in alphabetical order. |
| **Psalm 136:1–26** *(Great Hallel)* | Antiphonal Litany | הלל הגדול | Call-and-response twin columns pairing God's deeds on the left with the congregational refrain on the right. |
| **Proverbs 31:10–31** *(Virtuous Woman)* | 22-Letter Acrostic | אקרוסטיכון אלפביתי | 22 consecutive verses marked with Hebrew letters `א–ת` celebrating complete character. |
| **Ecclesiastes 3:2–8** *(Poem of Time)* | Two-Column Time Grid | לכל זמן | 14 contrasting pairs (28 seasons of life) set in balanced left/right columns. |
| **Lamentations 1–4** *(Acrostic Laments)* | Single & Triple Acrostic | אקרוסטיכון אלפביתי | 22-letter acrostics (Ch. 3 uses 3 verses per letter; Ch. 2–4 follow the scroll order with `פ` before `ע`). |

## Quick Start

- **Deploy to GitHub Pages:** Push this folder to `main`, then set **Settings → Pages → Source** to **GitHub Actions**. Edit and issue links auto-detect `*.github.io` repos (update `assets/js/config.js` only if using a custom domain).
- **Preview Locally:** Run `python3 -m http.server 8000` in the repo root and open `http://localhost:8000`.
- **Validate Changes:** Run `python3 scripts/validate.py` before opening a Pull Request.

---

# 繁體中文說明

**台灣原典直譯本（TDV, Taiwanese Direct Version）** 是一套收錄完整舊約與新約 66 卷（共 1,189 章）的開放原始碼繁體中文聖經，直接依據古希伯來文、亞蘭文與通用希臘文原典譯成適合現代台灣人閱讀的流暢書面語，並附有 5,629 則互動式原文與文化註釋。

## 三大核心特色

- **原典直譯，貼近現代台灣語境：** 直接從古希伯來文、亞蘭文與通用希臘文重譯，跳脫傳統宗教腔調，呈現自然清晰、適合現代台灣讀者閱讀的繁體中文書面語。
- **保留經典金句語感，並附原典註釋：** 遇到中文基督徒耳熟能詳的經典金句與慣用說法時，保留大家習慣的表達方式，同時在經文中加入互動註釋標記，補充原文、音譯、字面原意與歷史文化背景。
- **開放共修，一鍵提交修訂：** 全書依國際標準三碼縮寫拆分為 66 份獨立 JSON 檔案（`data/books/01-gen.json`–`66-rev.json`），網頁內建 **「在 GitHub 編輯」** 與 **「回報建議」** 按鈕，並透過 `scripts/validate.py` 自動檢查節數順序、格式與註釋一對一連結。

## 專屬排版與閱讀設計

- **雙主題視覺（暖陽晨光／黑色莊嚴）：** 可依閱讀環境切換柔和明亮的「暖陽晨光」與沉靜內斂的「黑色莊嚴」主題，並針對長時間閱讀調整對比度與字距。
- **新舊約專屬徽章與浮水印自動切換：** 閱讀舊約時自動顯示 **「七盞金燈台＋橄欖枝」** 徽章與淡雅背景浮水印；切換至新約時自動換成 **「古典金線十字架＋羽翼」** 徽章與浮水印。
- **底部滑出式原文註釋抽屜：** 點擊經文中的高亮詞句即會彈出互動註釋卡片，顯示古希伯來文／亞蘭文（自動 RTL 右至左排版）或通用希臘文原文、音譯與文化解析；開啟時會自動將對應經節保留在抽屜上方方便對照，並支援上下則切換與下滑關閉。
- **彈性排版與章節導覽：** 支援 **段落模式／逐節模式** 切換、字體大小調整、可折疊的 **書卷／章節背景分頁卡片**，以及右上角懸浮的段落快速導覽。
- **全書搜尋、書籤與單節操作：** 內建全本 1,189 章關鍵字搜尋與經節直達（例如 `約 3:16`）、舊約／新約範圍篩選、本地書籤紀錄，以及點選任一經節即可複製分享的浮動選單。
- **內建共修入口：** 每章副標題下方與每則註釋卡片內皆配置低調不干擾的 **「✎ 在 GitHub 編輯」** 與 **「⚑ 回報建議」** 連結。

### 馬所拉古卷與原典專屬版面一覽

本譯本針對全書 13 處經典經段（共 50 個段落）重現馬所拉古卷抄寫體例與古希伯來詩體結構，並支援於桌面與手機版一鍵切換「古卷版面／一般閱讀」：

| 經文出處 | 專屬版面類型 | 希伯來原文名稱 | 視覺呈現與古卷傳統意涵 |
| --- | --- | --- | --- |
| **出埃及記 15:1–19** 〈海之歌〉 | 海牆磚砌版面（半磚壓全磚） | אריח על גבי לבנה | 三欄與兩欄交錯砌磚排版，象徵紅海左右立起如牆的波濤。 |
| **民數記 6:24–26** 〈亞倫祭司三重祝福〉 | 祭司祝福三階漸增版面 | ברכת כהנים | 呼應古希伯來原文 3 詞、5 詞、7 詞的對稱漸增金字塔結構，三行置中逐層展開。 |
| **民數記 10:35–36** 〈約櫃之歌〉 | 倒置努恩括號版面 | נו״ן הפוכה | 於 10:35 前與 10:36 後以倒置努恩符號（Nun Hafukha）括起，標誌為獨立聖禮段落。 |
| **申命記 32:1–43** 〈摩西之歌〉 | 雙柱對仗版面（半磚壓半磚） | אריח על גבי אריח | 左右雙柱平行對仗抄寫，象徵天與地作為兩位見證人。 |
| **約書亞記 12:9–24** 三十一王全名錄 | 雙欄君王名錄（半磚壓半磚） | אריח על גבי אריח | 左側列迦南諸王、右側垂直對齊「一位」，一目了然呈現約旦河西三十一王。 |
| **士師記 5:1–31** 〈底波拉之歌〉 | 凱歌磚砌版面（半磚壓全磚） | אריח על גבי לבנה | 依馬所拉古卷規範，與〈海之歌〉同採交錯磚砌體抄寫。 |
| **撒母耳記下 22:5–51** 〈大衛之歌〉 | 雙柱對仗版面（半磚壓半磚） | אריח על גבי אריח | 採平行雙柱詩體抄寫，展現大衛凱旋頌歌的對仗節奏。 |
| **以斯帖記 9:7–9** 哈曼十子名錄 | 哈曼十子雙欄名錄 | עשרת בני המן | 十子名錄直列成行並對齊連接詞「與（וְאֵת）」，傳統於普珥節一口氣誦讀。 |
| **詩篇 119:1–176** 二十二字母離合大詩 | 離合詩字母組（每字母 8 節） | א–ת · תהלים קיט | 全篇依 22 個希伯來字母分為 22 組，每組 8 節皆以該字母起首。 |
| **詩篇 136:1–26** 〈大哈利路亞〉 | 大哈利路亞對唱版面 | הלל הגדול | 聖殿禮儀雙欄應答：左側領唱神蹟，右側每節齊聲回應「因為他忠誠的慈愛存到永遠」。 |
| **箴言 31:10–31** 才德女子離合頌 | 二十二字母離合詩版面 | אקרוסטיכון אלפביתי | 第 10–31 節依序以希伯來文 22 字母 `א–ת` 開頭，完整頌讚才德婦女的美德。 |
| **傳道書 3:2–8** 〈時間之詩〉 | 雙欄對仗〈時間之詩〉 | לכל זמן | 十四組生命正反對偶句（28 個時機）以左右雙欄平行對照排版。 |
| **耶利米哀歌 1–4 章** 字母離合哀歌 | 單重／三重字母離合哀歌 | אקרוסטיכון אלפביתי | 全章依 22 字母排列（第 3 章每字母連用 3 節；第 2–4 章依古卷傳統 `פ` 列於 `ע` 之前）。 |

## 快速使用

- **部署至 GitHub Pages：** 將本資料夾推送至 `main` 分支，於倉庫 **Settings → Pages → Source** 選擇 **GitHub Actions** 即可自動發布；在 `*.github.io` 網域下會自動偵測帳號與倉庫名稱（若使用自訂網域，請調整 `assets/js/config.js`）。
- **本地預覽：** 於專案根目錄執行 `python3 -m http.server 8000`，再以瀏覽器開啟 `http://localhost:8000`。
- **驗證資料：** 提交 Pull Request 前，可先執行 `python3 scripts/validate.py` 確認無格式或連結錯誤。

## Repository Structure / 目錄結構

```text
tdv/
├── index.html                  # Reader UI shell / 閱讀器主頁面
├── assets/
│   ├── css/styles.css          # Dual themes & typography / 雙主題與排版樣式
│   └── js/
│       ├── config.js           # GitHub repo link config / GitHub 連結設定
│       └── app.js              # Lazy-loading, search & notes / 載入、搜尋與註釋邏輯
├── data/
│   ├── manifest.json           # 66-book index / 全書 66 卷索引
│   ├── search-index.json       # Auto-built search index / 自動產生的搜尋索引
│   └── books/                  # 01-gen.json .. 66-rev.json / 66 卷獨立書卷檔
├── scripts/
│   ├── validate.py             # PR validation / 格式、節數與註釋驗證
│   └── build_search_index.py   # Search index builder / 搜尋索引建置
├── .github/
│   ├── ISSUE_TEMPLATE/translation-fix.yml
│   └── workflows/
│       ├── validate-pr.yml
│       └── deploy-pages.yml
├── CONTRIBUTING.md
├── LICENSE
├── LICENSE-CC0
├── LICENSE-MIT
└── README.md
```

## License / 授權條款

This project uses a dual-license structure so both the scripture text and the web reader can be freely reused and improved:

- **Scripture translation, backgrounds & original-language notes (`data/`):** [CC0 1.0 Universal](LICENSE-CC0) (Public Domain Dedication) — 經文譯文、背景與原文註釋採 **CC0 1.0 公眾領域貢獻宣告**，可自由引用、改作、散布與商用。
- **Website code, styles, scripts & workflows (`index.html`, `assets/`, `scripts/`, `.github/`):** [MIT License](LICENSE-MIT) — 網頁原始碼、樣式與自動化腳本採 **MIT 授權條款**。

See [LICENSE](LICENSE) for the full licensing summary.

## Support the Project — 支持本計畫

If you find **TDV (Taiwanese Direct Version)** helpful for your Bible study or ministry, you can support ongoing translation refinement and hosting on Ko-fi:

[![Support on Ko-fi](https://img.shields.io/badge/Ko--fi-Support%20TDV-FF5E5B?logo=ko-fi&logoColor=white)](https://ko-fi.com/hwandy94)

- Ko-fi: https://ko-fi.com/hwandy94
