# Omnichannel CRM & Sales Studio

マルチチャネル対応のCRM＆セールスオートメーションプラットフォーム。BtoB/BtoC向けの営業活動を一元管理し、AI駆動の自動フォローアップで成約率を向上させます。

## 🎯 主な機能

### 1. セールスパイプライン管理
- **カンバンボード**: リード→商談→成約までを視覚的に管理
- **案件管理**: 金額、確度、予想成約日などを追跡
- **ドラッグ&ドロップ**: ステージ間を直感的に移動

### 2. 顧客・アカウント管理
- **法人/個人アカウント**: 企業情報と個人情報を統合管理
- **業界タグ**: dental（歯科）、retail（小売）など業種別セグメント
- **コンタクト管理**: 連絡先、役職、SNSアカウントなど詳細情報

### 3. 自動シーケンス（追客自動化）
- **ステップメール**: 時間差での自動フォローアップ
- **マルチチャネル**: Email、SMS、DM、タスクなど複数チャネル対応
- **条件分岐対応**: 業界や属性に応じたパーソナライゼーション

### 4. AI文面生成
- **OpenAI統合**: GPT-4を使った自然な文面生成
- **テンプレート変数**: `{{firstName}}`, `{{company}}` などの自動置換
- **業界特化**: dental向けなど業界別の最適化

### 5. アクティビティトラッキング
- **送信履歴**: Email、SMS、電話、ミーティングなどすべて記録
- **開封・クリック追跡**: メールの開封率、クリック率を可視化
- **一元管理**: すべてのコミュニケーションを/inboxで確認

## 🏗️ アーキテクチャ

```
omnichannel-crm-sales-studio/
├── backend/              # NestJS + tRPC + Prisma
│   ├── src/
│   │   ├── prisma/      # Prisma client & schema
│   │   ├── trpc/        # tRPC routers & procedures
│   │   ├── modules/     # Email/SMS services
│   │   └── main.ts
│   └── prisma/
│       └── schema.prisma # データベーススキーマ
│
├── frontend/            # Next.js 14 App Router
│   ├── src/
│   │   ├── app/         # ページ (pipeline, accounts, etc.)
│   │   ├── components/  # 共通コンポーネント
│   │   └── lib/         # tRPC client
│   └── package.json
│
└── worker/              # Sequence automation worker
    ├── src/
    │   ├── services/    # Email, SMS, Sequence services
    │   └── index.ts     # Worker main loop
    └── package.json
```

## 🛠️ 技術スタック

### バックエンド
- **NestJS**: エンタープライズグレードのNode.jsフレームワーク
- **tRPC**: TypeScript型安全なRPC通信
- **Prisma**: 次世代ORMでPostgreSQL操作
- **OpenAI API**: GPT-4による文面生成

### フロントエンド
- **Next.js 14**: App Routerによる最新のReactフレームワーク
- **TailwindCSS**: ユーティリティファーストCSS
- **React Query**: サーバーステート管理（tRPC統合）
- **date-fns**: 日付操作ライブラリ

### データベース
- **PostgreSQL**: リレーショナルデータベース
- **Prisma Migrations**: スキーマバージョン管理

### 通知・メッセージング
- **Resend**: メール配信（ダミー実装済み、差し替え可能）
- **Twilio/SMS API**: SMS送信（ダミー実装済み、差し替え可能）

## 📊 データモデル

### コアエンティティ
- **Account**: 法人/個人アカウント（企業・組織情報）
- **Contact**: 連絡先（個人情報、メール、電話など）
- **Deal**: 案件（商談、金額、ステージ管理）
- **Activity**: アクティビティ（Call, Email, Meeting, DM, Note）

### シーケンス関連
- **Sequence**: シーケンス本体（名前、説明、業界タグ）
- **SequenceStep**: ステップ定義（タイプ、テンプレート、遅延時間）
- **SequenceEnrollment**: 登録状況（進行中、完了、キャンセル）

## 🚀 セットアップ

### 前提条件
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### 1. リポジトリクローン
```bash
git clone <repository-url>
cd omnichannel-crm-sales-studio
```

### 2. 依存関係インストール
```bash
npm install
```

### 3. 環境変数設定

**backend/.env**
```env
DATABASE_URL="postgresql://user:password@localhost:5432/omnichannel_crm?schema=public"
PORT=3001
OPENAI_API_KEY=sk-your-openai-api-key
RESEND_API_KEY=re_your-resend-api-key  # 本番環境で必要
NODE_ENV=development
```

**worker/.env**
```env
DATABASE_URL="postgresql://user:password@localhost:5432/omnichannel_crm?schema=public"
OPENAI_API_KEY=sk-your-openai-api-key
CHECK_INTERVAL_SECONDS=60
FROM_EMAIL=noreply@yourcompany.com
FROM_PHONE=+15551234567
```

**frontend/.env.local**
```env
NEXT_PUBLIC_TRPC_URL=http://localhost:3001/trpc
```

### 4. データベースセットアップ
```bash
cd backend
npx prisma migrate dev --name init
npx prisma generate
```

### 5. 開発サーバー起動
```bash
# ルートディレクトリで全サービス起動
npm run dev

# または個別起動
npm run dev:backend   # http://localhost:3001
npm run dev:frontend  # http://localhost:3000
npm run dev:worker    # バックグラウンドで実行
```

### 6. ブラウザでアクセス
```
http://localhost:3000
```

## 📱 画面構成

### /pipeline
案件をカンバン形式で管理。Lead → Qualified → Proposal → Negotiation → Won/Lost のステージで視覚化。

### /accounts
法人・個人アカウント一覧。業界、連絡先、関連コンタクト・案件数を表示。

### /contacts
コンタクト一覧。テーブル形式で名前、メール、役職、所属企業、タグを管理。

### /sequences
自動追客シーケンス管理。ステップ作成、コンタクト登録、進捗確認が可能。

### /inbox
送信済みEmail/DM/SMS/通話ログなどアクティビティ履歴。開封・クリック・返信状況を追跡。

## 🤖 シーケンスワーカー

バックグラウンドで動作し、登録されたコンタクトに対して自動的にメッセージを送信します。

### 動作フロー
1. `SequenceEnrollment` テーブルをポーリング（デフォルト60秒間隔）
2. `nextActionAt` が現在時刻を過ぎているものを取得
3. 該当ステップのテンプレートから文面を生成（OpenAI使用）
4. Email/SMS/DMを送信（現在はコンソールログ）
5. 次のステップに進めるか、完了とマーク

### 起動方法
```bash
cd worker
npm run dev
```

ログ例：
```
🔄 [SEQUENCE WORKER] Found 3 pending enrollments to process
📤 Processing enrollment abc123
   Contact: John Doe
   Sequence: Dental Practice Outreach
   Step: 1 (EMAIL)
📧 [EMAIL SERVICE] Sending email:
   To: john@example.com
   Subject: Improve Your Practice Efficiency
   ✅ Email sent successfully
✅ Moved to step 2, next action at 2024-01-15T10:00:00.000Z
```

## 🔌 API統合

### Email配信 (Resend)
現在はダミー実装。本番環境では以下のように差し替え：

```typescript
// backend/src/modules/email/email.service.ts
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const result = await resend.emails.send({
  from: params.from,
  to: params.to,
  subject: params.subject,
  html: params.html,
});
```

### SMS配信 (Twilio)
現在はダミー実装。本番環境では：

```typescript
// backend/src/modules/sms/sms.service.ts
import twilio from 'twilio';

const client = twilio(accountSid, authToken);
const result = await client.messages.create({
  to: params.to,
  from: params.from,
  body: params.message,
});
```

## 🔮 将来の統合計画

### 1. unified-notification-hub との統合
マルチチャネル通知を一元管理する通知ハブとの統合を計画しています。

**統合メリット**:
- Email、SMS、Push通知、Slackなどすべてのチャネルを統一API経由で送信
- 送信履歴・配信状況を一元トラッキング
- 優先度ベースのルーティング
- テンプレート管理の共通化

**実装例**:
```typescript
// Notification Hubを使った送信
await notificationHub.send({
  channel: 'email',
  to: contact.email,
  template: 'sales_followup_1',
  variables: { firstName: contact.firstName, company: account.name },
  priority: 'high',
});
```

### 2. ai-sales-call-assistant-template との統合
AI音声アシスタントによる営業電話の自動化・支援ツールとの統合。

**統合メリット**:
- 音声通話をテキスト化してActivityとして記録
- 通話中のリアルタイムアシスト（次の質問、反論処理など）
- 通話後の自動要約とCRMへの同期
- 感情分析によるリード品質スコアリング

**実装例**:
```typescript
// 通話後にCRMへ自動記録
await trpc.activity.create.mutate({
  type: 'CALL',
  contactId: contact.id,
  subject: 'Sales Call - Product Demo',
  body: transcription.summary,
  completedAt: new Date(),
  customFields: {
    sentiment: 'positive',
    nextAction: 'send_proposal',
    callDuration: 1200, // seconds
  },
});
```

### 3. その他の統合候補
- **Zapier/Make**: ノーコードワークフロー連携
- **Calendly**: ミーティングスケジューリング連携
- **Stripe**: 請求・決済管理
- **HubSpot/Salesforce**: 既存CRMとのデータ同期
- **LinkedIn Sales Navigator**: プロフィール自動取得

## 📈 スケーラビリティ

### 現状のアーキテクチャ
- Backend: 単一サーバー（NestJS）
- Worker: 単一プロセス（ポーリング）
- Frontend: 静的ホスティング可能

### スケーリング戦略
1. **Backend**: 水平スケール（ロードバランサー + 複数インスタンス）
2. **Worker**: 複数ワーカープロセス（Redis Queueで分散処理）
3. **Database**: リードレプリカ、コネクションプーリング
4. **Cache**: Redis導入でAPI応答高速化

## 🧪 テスト

```bash
# バックエンドテスト
cd backend
npm test

# フロントエンドテスト
cd frontend
npm test

# E2Eテスト
npm run test:e2e
```

## 📝 ライセンス

MIT

## 🤝 コントリビューション

1. このリポジトリをフォーク
2. Feature branchを作成 (`git checkout -b feature/amazing-feature`)
3. 変更をコミット (`git commit -m 'Add amazing feature'`)
4. Branchにプッシュ (`git push origin feature/amazing-feature`)
5. Pull Requestを作成

## 📞 サポート

質問やバグ報告は [Issues](https://github.com/yourorg/omnichannel-crm-sales-studio/issues) へお願いします。

---

Built with ❤️ for modern sales teams
