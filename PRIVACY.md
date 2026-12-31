# Privacy & Security Policy / プライバシー・セキュリティポリシー

**Last Updated / 最終更新日:** 2026-12-31

---

## English

**Early Years Atlas** is built with a **strict privacy-first, zero-collection architecture** because child birth dates and parenting notes are sensitive family information.

1. **No Data Leaves Your Device**
   - The birth date you enter and any bookmarked items are stored **exclusively in your browser's `localStorage`** on your own device.
   - This app has **no backend database**, **no user accounts**, **no cookies**, **no analytics (e.g., Google Analytics)**, and **no third-party tracking scripts**.
2. **Zero Third-Party Runtime Dependencies**
   - All CSS, JavaScript, and research JSON datasets are self-hosted on the same origin.
   - A strict **Content Security Policy (CSP)** (`default-src 'self'; script-src 'self'; connect-src 'self'; form-action 'none'`) prevents unauthorized external script execution or data exfiltration.
   - `<meta name="referrer" content="no-referrer">` prevents leaking page context when opening external paper links (PubMed, PMC, DOI).
3. **One-Tap Data Erasure**
   - You can permanently erase all locally stored data (birth date and bookmarks) anytime using the **"Erase local data"** button in the footer.
4. **Medical Disclaimer**
   - This tool is an educational cross-reference comparing developmental research and pedagogy texts. It is **not** a medical device, diagnostic tool, or substitute for professional pediatric care.

---

## 日本語

**育ちの横断マップ（Early Years Atlas）** は、お子さまの生年月日や育児メモといった大切な家族情報を守るため、**完全ローカル保存・外部送信ゼロ**で設計されています。

1. **個人情報は端末の外へ一切送信されません**
   - 入力された生年月日や「気になるメモ」は、**お使いの端末のブラウザ内（`localStorage`）のみ**に保存されます。
   - バックエンドDB、アカウント登録、Cookie、Google Analytics等のアクセス解析、外部広告・トラッキングスクリプトは**一切使用していません**。
2. **外部CDNゼロ・厳格なセキュリティ設定**
   - CSS・JavaScript・論文データJSONはすべて同一オリジンから配信し、厳格な **Content Security Policy（CSP）** により外部スクリプト実行や不正通信を遮断しています。
   - `referrer: no-referrer` を設定し、外部論文リンク（PubMed・PMC・DOI等）を開く際にもリファラー情報を送信しません。
3. **ワンタップでの全データ消去**
   - 画面下部の **「端末データを全消去」** ボタンから、保存された生年月日とメモをいつでも即時削除できます（共有端末でも安心です）。
4. **医療免責事項**
   - 本アプリは発達科学の公開論文や教育方針を比較する参考ツールであり、医療診断・発達評価を行うものではありません。お子さまの発達や健康に心配がある場合は、小児科医・地域の保健師等の専門家にご相談ください。
