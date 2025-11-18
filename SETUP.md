# セットアップガイド

このガイドでは、Omnichannel CRM & Sales Studioをローカル環境で動かすまでの手順を説明します。

## 📋 必要な環境

- Node.js 18以上
- PostgreSQL 14以上
- npm または yarn
- Git

## 🚀 クイックスタート

### 1. PostgreSQLのセットアップ

PostgreSQLがインストールされていない場合：

**macOS (Homebrew)**:
```bash
brew install postgresql@14
brew services start postgresql@14
```

**Ubuntu/Debian**:
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows**:
[PostgreSQL公式サイト](https://www.postgresql.org/download/windows/)からインストーラーをダウンロード

### 2. データベース作成

```bash
# PostgreSQLに接続
psql postgres

# データベース作成
CREATE DATABASE omnichannel_crm;

# ユーザー作成（オプション）
CREATE USER crm_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE omnichannel_crm TO crm_user;

# 終了
\q
```

### 3. リポジトリのクローンと依存関係インストール

```bash
git clone <repository-url>
cd omnichannel-crm-sales-studio
npm install
```

### 4. 環境変数の設定

**backend/.env** を作成:
```bash
cd backend
cp .env.example .env
```

`.env` を編集:
```env
DATABASE_URL="postgresql://crm_user:your_password@localhost:5432/omnichannel_crm?schema=public"
PORT=3001
OPENAI_API_KEY=sk-your-actual-openai-key  # OpenAIのAPIキーを設定
NODE_ENV=development
```

**worker/.env** を作成:
```bash
cd ../worker
cp .env.example .env
```

`.env` を編集（backendと同じDATABASE_URLとOPENAI_API_KEYを使用）

**frontend/.env.local** を作成:
```bash
cd ../frontend
echo "NEXT_PUBLIC_TRPC_URL=http://localhost:3001/trpc" > .env.local
```

### 5. データベースマイグレーション

```bash
cd ../backend
npx prisma migrate dev --name init
npx prisma generate
```

### 6. サンプルデータ投入（オプション）

```bash
npm run db:seed
```

これにより以下のデータが作成されます：
- 2つのアカウント（歯科クリニック、小売店）
- 3つのコンタクト
- 3つの案件
- 1つのシーケンス（3ステップ）
- 2つのアクティビティ

### 7. 開発サーバー起動

**ターミナル1: Backend**
```bash
cd backend
npm run start:dev
```

**ターミナル2: Frontend**
```bash
cd frontend
npm run dev
```

**ターミナル3: Worker (オプション)**
```bash
cd worker
npm run dev
```

または、ルートディレクトリから一括起動：
```bash
npm run dev
```

### 8. ブラウザでアクセス

```
http://localhost:3000
```

## 🎨 初期画面

起動したら、以下の画面が表示されます：

1. **ホーム**: 各機能へのリンク
2. **Pipeline** (`/pipeline`): カンバンボード（サンプルデータあり）
3. **Accounts** (`/accounts`): アカウント一覧
4. **Contacts** (`/contacts`): コンタクト一覧
5. **Sequences** (`/sequences`): シーケンス管理
6. **Inbox** (`/inbox`): アクティビティログ

## 🧪 動作確認

### 1. アカウント・コンタクトの作成
1. `/accounts` で「+ New Account」をクリック
2. 企業情報を入力して作成
3. `/contacts` で「+ New Contact」をクリック
4. コンタクト情報を入力（作成したアカウントを選択）

### 2. 案件の作成
1. `/pipeline` で「+ New Deal」をクリック
2. 案件名、金額を入力
3. ステータスを選択して作成
4. カンバンボード上でドラッグ&ドロップでステージ変更可能

### 3. シーケンスのテスト
1. `/sequences` で「+ New Sequence」をクリック
2. シーケンス名、業界タグを入力
3. 作成したシーケンスをクリックして詳細画面へ
4. 「+ Add Step」でステップを追加
   - タイプ: Email
   - Subject: テストメール
   - Template: `Hi {{firstName}}, this is a test email for {{company}}.`
   - Delay: 0日 0時間
5. 「+ Enroll」でコンタクトを登録
6. Workerのログを確認（60秒以内にメールが送信される）

### 4. AI文面生成のテスト（OpenAI APIキー必要）
シーケンスステップのテンプレートに変数を含めると、自動的にOpenAIが自然な文面を生成します。

例：
```
Hi {{firstName}},

I noticed {{company}} is in the {{industry}} industry.
We have a solution that can help you increase efficiency by 30%.

Would you be interested in a quick call?
```

## 🔧 トラブルシューティング

### データベース接続エラー
```
Error: Can't reach database server
```

**解決策**:
1. PostgreSQLが起動しているか確認: `pg_isready`
2. DATABASE_URLが正しいか確認
3. データベースが存在するか確認: `psql -l`

### ポート競合エラー
```
Error: Port 3000 is already in use
```

**解決策**:
```bash
# プロセスを確認
lsof -i :3000

# プロセスを終了
kill -9 <PID>
```

### Prisma Client エラー
```
Error: @prisma/client did not initialize yet
```

**解決策**:
```bash
cd backend
npx prisma generate
```

### OpenAI API エラー
```
Error: Invalid API key
```

**解決策**:
1. [OpenAI Platform](https://platform.openai.com/api-keys)でAPIキーを取得
2. `.env`ファイルに正しいキーを設定
3. サーバーを再起動

## 📚 次のステップ

1. **本番環境デプロイ**: Vercel (Frontend) + Railway (Backend + Worker) + Neon (PostgreSQL)
2. **メール送信の実装**: Resend APIの実装
3. **SMS送信の実装**: Twilio APIの実装
4. **認証の追加**: NextAuth.jsまたはClerk
5. **テストの追加**: Jest + React Testing Library

## 💡 ヒント

- Prisma Studioでデータベースを可視化: `npm run db:studio`
- マイグレーション履歴: `backend/prisma/migrations/`
- ログ確認: Workerのコンソール出力でシーケンス実行状況を確認
- API確認: `http://localhost:3001/trpc` (tRPCエンドポイント)

## 🤝 サポート

問題が解決しない場合は、GitHubのIssuesで質問してください。
