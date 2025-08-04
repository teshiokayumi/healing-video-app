# 癒しをあなたに (Healing for You)

癒しの動画を提供するアプリケーションです。月額1ドルのサブスクリプションで癒しの動画を楽しめます。

## 機能

- 癒しの動画プレイヤー
- 音声のミュート/アンミュート
- 動画のループ再生
- ランダム動画選択
- Stripeを使った月額1ドルのサブスクリプション
- レスポンシブデザイン

## セットアップ

### 前提条件
- Node.js
- Stripeアカウント

### 1. 依存関係のインストール
```bash
npm install
```

### 2. Stripeの設定

1. [Stripe Dashboard](https://dashboard.stripe.com/)でアカウントを作成
2. テスト用の公開キーとシークレットキーを取得
3. 月額1ドルの価格プランを作成
4. 環境変数を設定

### 3. 環境変数の設定

`env.example`を参考に`.env.local`ファイルを作成：

```env
# Stripe設定
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
STRIPE_SECRET_KEY=sk_test_your_secret_key_here
STRIPE_PRICE_ID=price_your_price_id_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
```

### 4. アプリケーションの実行
```bash
npm run dev
```

## Stripeの設定手順

### 1. 価格プランの作成
1. Stripe Dashboardで「製品」→「価格」を選択
2. 新しい価格を作成：
   - 価格：$1.00
   - 請求頻度：月次
   - 通貨：USD

### 2. Webhookの設定
1. Stripe Dashboardで「開発者」→「Webhook」を選択
2. 新しいエンドポイントを追加：
   - URL: `https://your-domain.com/api/webhook`
   - イベント: `invoice.payment_succeeded`, `invoice.payment_failed`

### 3. サーバーサイドの実装
`server/payment-handler.js`を参考に、実際のサーバーサイドAPIを実装してください。

## 技術スタック

- React 19
- TypeScript
- Vite
- Stripe
- Tailwind CSS

## ライセンス

このプロジェクトはプライベートです。
