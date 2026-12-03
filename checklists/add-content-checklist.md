# 追加時の確認項目チェックリスト

push 前に全部確認する。理由と手順は各スキル側、形式の正は
`tact-aim-add-content/references/`、データ整合は `scripts/` の検証器で落とす。

## 着手前

- [ ] 形態を判定した（TurboWarp sb3直接 / Coding TS。→ investigation-and-tools.md）
- [ ] 対象レポは MOD 側か（蒸留版には入れない）
- [ ] TACT-AIM-BOT の構造化データで既存性能・フィールド意味を引いた
- [ ] 流用元の既存要素を1つ決め、その全データを読んだ
- [ ] 未指定の数値・デザインは「仮置き」として一覧化した（勝手に確定しない）
- [ ] 新しい解放種別・新スキル・完全新規の効果が必要なら作者の判断事項として切り分けた
- [ ] バランス: 高性能には代償がセットになっている（最強武器は作らない）

## データ（検証器で落とす）

- [ ] `node scripts/check-records.mjs <repo>` がエラー0
      （レコード長・終端・English 件数・Buff 位置対応）
- [ ] `node scripts/check-bullet-program.mjs <repo>` がエラー0
      （アリティ、特に Length の生成物。生成物の言及順序）
- [ ] `node scripts/check-names.mjs <repo> [--signal ...]` がエラー0
      （idx10 = プログラム名の解決、信号系の idx10 = 自名）
- [ ] ステージリストを編集した場合、buildSb3 の上書きフック対象に入っている

## ロジック

- [ ] 新規手順（メソッド）を足していない（毎フレーム処理は既存手順の末尾へゲート付き）
- [ ] constraints.md の制約表を通らない書き方をしていない
      （compare は `< 0` 形、Math.min 不可、三項は文位置のみ 等）
- [ ] タイマーの設定経路は1箇所だけ
- [ ] 他人の発射で自分の状態が立たないよう発射者 ID チェックがある
- [ ] インベントリを再構築するモードは Got_weapon へ登録している
- [ ] クラウド形式は固定長のまま（新規クラウド変数は追加できない）
- [ ] 新規の同期・判定はクライアント申告を信用していない（受信側クランプ＋整合チェック）
- [ ] 効果の語彙は既存の Bullet_name / Buff_name の中だけ

## コスチューム / SVG

- [ ] `node scripts/check-costumes.mjs <repo> --require <追加した名前>` がエラー0
      （登録一致、`*` 連続ブロック内、必須セット）
- [ ] 改名・削除したコスチュームの旧エントリを登録先から除いた
      （distilled は assets.ts、MOD repo はマニフェスト側も）
- [ ] キャンバス・回転中心が流用元と同一で、顔の向き（+x 向き、頭頂は −x 側）を確認した
- [ ] 色は原作パレットの実測色だけ。プレビューを body+ / body++ / ポートレートで目視した

## テストと sb3（検証ゲート）

- [ ] `npx tsc` の後に `npm test` 全合格。件数を直書きした既存テストの期待値を更新した
- [ ] Pen_All（単一ファイル版は Pen_All.ts、分割版は `src/distilled/Pen_All/` 配下）を編集した場合、`detranspile:check-distilled` の差分が意図した変更だけ
- [ ] 起動ダイジェストの再基準化: 新旧 G 全項目の比較で、差分が追加データ由来だけ
- [ ] `detranspile:build-distilled` で sb3 再生成 → `validate_sb3.py` が **0 issues**
      → `verify-distilled.sh` が **BOOT TEST: PASS**
- [ ] sb3 の中身を直接確認した: 新コスチューム、マニフェスト全アセット同梱、
      ステージリストの長さ、クラウド変数が CLOUD1〜10 のみ
- [ ] 成果物 sb3 を所定の場所へコピーし、`out/` を消した

## 報告

- [ ] 仮置きにした値・コピーを全部「仮置き」と明示した
- [ ] テスト件数・構造検証の件数・ダイジェストの差分内容を数字で書いた
- [ ] MOD 用ノート（MYTHOLOGY_NOTES.md 等）に結果を残した
- [ ] GitHub 書き込みは集約した（commit / push は各1回）
