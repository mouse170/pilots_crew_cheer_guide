# Pilots Crew 設計系統規範（DESIGN.md）

依循 `stitch-design`、`gemini-frontend-design` 與 `nano-banana-parallax` 規範，還原 2026–27 賽季桃園璞園領航猿啦啦隊 **Pilots Crew** 官方航廈日光主視覺風格。

## 1. 視覺氛圍與色彩標定（Color Calibration）

* **風格定位**：明亮日光機場航廈（Daylit Aviation Terminal），兼具運動應援活力與清晰資訊層級。
* **語意化色彩變數**：
  * `--background`: `#F6F8FC`（日光航廈淺灰藍基底）
  * `--card`: `#FFFFFF`（純白卡片表面）
  * `--content`: `#EDF2FA`（次級分組底色）
  * `--foreground`: `#181F44`（深航太海軍藍主文字，對比度 >= 11:1）
  * `--muted-foreground`: `#4E5A7E`（輔助說明文字，對比度 >= 5.5:1）
  * `--border`: `rgba(24, 31, 68, 0.12)`
  * `--primary`: `#F36F21`（領航猿活力橘，全站唯一主強調色）
  * `--primary-foreground`: `#FFFFFF`
  * `--accent-pink`: `#EC6FA3`（主視覺夕陽粉點綴，僅用於航空條紋與細節裝飾）
  * `--accent-navy`: `#1D224E`（領航猿制服深海軍藍）

## 2. 字體階層（Typography）

* **標題字體**：`Outfit` + `Noto Sans TC` + `Noto Sans KR`，緊湊字距（`-0.025em`）。
* **數字規範**：所有背號、排數、座號與距離強制使用 `tabular-nums`。
* **字級紀律**：全站正文鎖定 3 階尺度，不使用裝飾性前綴標籤或假遙測字樣。
