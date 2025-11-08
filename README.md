# サブスク自動管理アプリ

パスワードマネージャーやクレジットカード明細から、サブスクリプション情報を自動で検出・管理するReact Nativeアプリです。

## 主な機能

### 自動検出機能
- **パスワードマネージャーからのインポート**
  - 1Password、Bitwarden、Chrome等のCSVファイルをインポート
  - 保存されているURLから自動的にサブスクリプションを検出
  - Netflix、Spotify、Adobe CC など60以上の主要サービスに対応

- **クレジットカード明細の分析**
  - クレカ明細のCSVファイルをアップロード
  - 定期的な支払いパターンを自動検出
  - 年会費などの年次支払いも検出

### 管理機能
- **サブスクリプション一覧**
  - 全サブスクの一覧表示
  - カテゴリ別の色分け表示（動画配信、ソフトウェア、ニュースなど）
  - 月額・年額の合計金額を自動計算
  - 近日中の支払い予定を表示

- **支払いカレンダー**
  - カレンダー形式で支払日を視覚化
  - 月ごとの支払い合計を表示
  - 特定の日の支払い詳細を確認

- **通知機能**
  - 支払い日の3日前に通知
  - 当日の朝にも再通知
  - プッシュ通知で見逃し防止

## 技術スタック

- **React Native** (Expo)
- **TypeScript**
- **Zustand** (状態管理)
- **React Native Paper** (UIコンポーネント)
- **AsyncStorage** (データ永続化)
- **date-fns** (日付処理)
- **expo-notifications** (通知機能)
- **expo-document-picker** (ファイル選択)

## セットアップ

### 必要な環境
- Node.js 18以上
- npm または yarn
- Expo Go アプリ（スマホでの動作確認用）

### インストール

```bash
# 依存関係をインストール
npm install

# 開発サーバーを起動
npm start

# iOS/Androidで起動（エミュレータまたは実機）
npm run ios
npm run android
```

## 使い方

### 1. パスワードマネージャーからインポート

1. パスワードマネージャー（1Password、Bitwarden、Chrome等）からCSVをエクスポート
2. アプリ右下の「インポート」ボタンをタップ
3. 「パスワードマネージャー（CSV）」を選択
4. エクスポートしたCSVファイルを選択
5. 検出されたサブスクリプションを確認してインポート

#### パスワードマネージャーのCSVエクスポート方法

**1Password:**
1. 設定 → エクスポート → CSV
2. すべての項目をエクスポート

**Bitwarden:**
1. ツール → データのエクスポート
2. ファイル形式: CSV

**Chrome:**
1. chrome://settings/passwords
2. ⋮ メニュー → パスワードをエクスポート

### 2. クレジットカード明細からインポート

1. クレジットカード会社のサイトから利用明細をCSVでダウンロード
2. アプリ右下の「インポート」ボタンをタップ
3. 「クレジットカード明細（CSV）」を選択
4. ダウンロードしたCSVファイルを選択
5. 定期的な支払いパターンが自動検出されます

#### 対応しているCSVフォーマット
- 日付、店舗名、金額の3列を含むCSV
- カンマ区切りまたはタブ区切り
- ヘッダー行の有無は自動判定

### 3. カレンダーで支払い予定を確認

1. 下部タブの「カレンダー」をタップ
2. 支払い予定がある日にはドットが表示されます
3. 日付をタップすると、その日の支払い詳細を表示

### 4. 通知設定

- アプリ初回起動時に通知許可を求められます
- 許可すると、支払い日の3日前と当日に自動通知されます

## 対応サブスクリプションサービス

### 動画・音楽配信
- Netflix、Amazon Prime、Disney+、Hulu、U-NEXT
- Spotify、Apple Music、Amazon Music、LINE MUSIC
- YouTube Premium、Abemaプレミアム、dアニメストア

### ソフトウェア・SaaS
- Adobe Creative Cloud、Microsoft 365
- GitHub、Notion、Evernote

### クラウドストレージ
- Dropbox、Google One、iCloud+

### ニュース
- 日経電子版、NewsPicks、The New York Times

### ゲーム
- PlayStation Plus、Nintendo Switch Online、Xbox Game Pass

### その他
- 教育系（スタディサプリ、Udemy、Coursera）
- フィットネス（LEAN BODY）
- クレジットカード年会費

## プロジェクト構成

```
subscription-auto-aggregator/
├── src/
│   ├── data/                    # 既知サービスのデータベース
│   │   └── knownServices.ts
│   ├── navigation/              # ナビゲーション設定
│   │   └── AppNavigator.tsx
│   ├── screens/                 # 画面コンポーネント
│   │   ├── HomeScreen.tsx       # メイン画面（サブスク一覧）
│   │   └── CalendarScreen.tsx  # カレンダー画面
│   ├── services/                # ビジネスロジック
│   │   ├── passwordManagerImporter.ts  # パスワードマネージャーのインポート
│   │   ├── creditCardAnalyzer.ts       # クレカ明細の分析
│   │   ├── subscriptionDetector.ts     # サブスク自動検出
│   │   └── notificationService.ts      # 通知機能
│   ├── store/                   # 状態管理
│   │   └── subscriptionStore.ts
│   └── types/                   # TypeScript型定義
│       └── index.ts
├── App.tsx                      # アプリのエントリーポイント
├── package.json
├── tsconfig.json
└── app.json
```

## セキュリティについて

- すべてのデータはデバイス内のAsyncStorageに保存されます
- サーバーへのデータ送信は一切行いません
- パスワード情報は保存されず、URLとサービス名のみを使用します

## トラブルシューティング

### サブスクリプションが検出されない場合

1. **パスワードマネージャーからインポート時:**
   - CSVファイルにURLが含まれているか確認
   - サポートされているフォーマットか確認（1Password、Bitwarden、Chrome）

2. **クレカ明細からインポート時:**
   - CSVに日付、店舗名、金額が含まれているか確認
   - 少なくとも2回以上の同じ店舗での支払いが必要（定期支払いの検出のため）

### 通知が来ない場合

1. デバイスの通知設定を確認
2. アプリの通知権限が許可されているか確認
3. 次回支払日が正しく設定されているか確認

## 今後の予定

- [ ] 手動でのサブスク追加機能
- [ ] サブスク編集・削除機能の強化
- [ ] 統計グラフの追加（月別推移、カテゴリ別円グラフなど）
- [ ] データのエクスポート機能
- [ ] ダークモード対応
- [ ] 無料トライアル期間の管理

## ライセンス

MIT License

## 貢献

プルリクエスト、Issue報告を歓迎します！

特に以下のような貢献を募集しています：
- 新しいサブスクリプションサービスの追加
- 他のパスワードマネージャーのサポート
- UIの改善提案
- バグ報告

## 開発者

このアプリは個人の学習・実験目的で作成されました。
