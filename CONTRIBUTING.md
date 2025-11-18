# コントリビューションガイド

Omnichannel CRM & Sales Studioへのコントリビューションをありがとうございます！

## 🎯 コントリビューション方法

### バグ報告
バグを発見した場合は、以下の情報を含めてIssueを作成してください：
- バグの詳細な説明
- 再現手順
- 期待される動作
- 実際の動作
- 環境情報（OS、Node.jsバージョンなど）

### 機能リクエスト
新機能の提案は大歓迎です。以下を含めてください：
- 機能の説明
- ユースケース
- 実装案（オプション）

### Pull Request

1. リポジトリをフォーク
2. 新しいブランチを作成
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. 変更を実装
4. テストを追加（該当する場合）
5. コミット
   ```bash
   git commit -m "Add: your feature description"
   ```
6. プッシュ
   ```bash
   git push origin feature/your-feature-name
   ```
7. Pull Requestを作成

## 📝 コーディング規約

### TypeScript
- 型を明示的に定義
- `any`型の使用は最小限に
- インターフェースを活用

### コミットメッセージ
```
<type>: <subject>

<body>
```

Types:
- `Add`: 新機能追加
- `Fix`: バグ修正
- `Update`: 既存機能の更新
- `Refactor`: リファクタリング
- `Docs`: ドキュメント変更
- `Test`: テスト追加・修正

例:
```
Add: email template preview feature

- Added preview component for sequence steps
- Implemented real-time variable substitution
- Added unit tests for template parser
```

### コードスタイル
- Prettier + ESLintの設定に従う
- インデント: 2スペース
- セミコロン: あり
- クォート: シングルクォート（JSX以外）

## 🧪 テスト

新機能やバグ修正には、必ずテストを追加してください。

```bash
# ユニットテスト
npm test

# E2Eテスト
npm run test:e2e
```

## 🔍 レビュープロセス

1. Pull Requestを作成すると、メンテナーがレビュー
2. 必要に応じて修正をリクエスト
3. 承認後、mainブランチにマージ

## 📚 ドキュメント

コードの変更に伴い、以下のドキュメントも更新してください：
- README.md
- SETUP.md
- コード内のコメント
- API仕様書（該当する場合）

## 💡 開発のヒント

### ローカル開発環境
```bash
npm run dev          # 全サービス起動
npm run dev:backend  # Backendのみ
npm run dev:frontend # Frontendのみ
npm run dev:worker   # Workerのみ
```

### データベース
```bash
npx prisma studio    # GUIでデータ確認
npx prisma migrate dev # マイグレーション作成
npx prisma generate  # Clientの再生成
```

### デバッグ
- Backend: `console.log`またはVS Code debugger
- Frontend: React DevTools
- Database: Prisma Studio

## 🙏 行動規範

- 敬意を持って接する
- 建設的なフィードバックを提供
- 多様性を尊重
- 協力的な姿勢を維持

## 📧 連絡先

質問や提案がある場合は、以下の方法でご連絡ください：
- GitHub Issues
- GitHub Discussions

ありがとうございます！
