---
name: tact-aim-add-content
description: TACT-AIM 系 MOD（TACT-AIM-MOD / TACT-AIM-MYTHOLOGY）へ新武器・新アイテム・新キャラ・新概念を追加するときのルーター。対象形態（TurboWarp sb3直接 / Coding TS）の判定、種類別スキルへの振り分け、共通の不変原則と検証ゲートだけを持つ。詳細手順は references/ と種類別スキルにある。
---

# TACT-AIM 系 MOD へコンテンツを追加する（ルーター）

このスキルは入口だけを持つ。詳細をここで再掲しない。
対象: `deshihito/TACT-AIM-MYTHOLOGY`（本命）と `deshihito/TACT-AIM-MOD`。
distilled（原作の純粋コピー）には MOD 用の追加を入れない。

## 1. 形態（mode）を判定する

| 成果物 | mode | 使う経路 |
|---|---|---|
| .sb3 単体（git/npm/TS なし） | TurboWarp | tact CLI の sb3 直接編集（クローン方式）。ロジックフックは扱わない |
| TS リポジトリ | Coding | データ → フック → コスチューム → テスト → sb3 再生成 |

判定材料と tact CLI の詳細: [references/investigation-and-tools.md](references/investigation-and-tools.md)
（着手時に必ず読む）。AI が sb3 を触るのは tact-core 経由だけ。

## 2. 種類別に振り分ける

| 追加するもの | スキル |
|---|---|
| メイン武器 | `tact-aim-add-weapon` |
| サブ・アイテム・設置物・ガード | `tact-aim-add-item` |
| 弾（単体） | `tact-aim-add-bullet` |
| バフ / デバフ | `tact-aim-add-buff` |
| キャラ | `tact-aim-add-character` |
| Pen_All へのロジック差し込み | `tact-aim-extend-pen-all` |
| 新概念・新システム・NPC/モード | `tact-aim-add-concept` |
| SVG / コスチューム | `tact-aim-svg-costumes` |
| sb3 検証・往復・ダイジェスト | `tact-aim-sb3-round-trip` |

## 3. references の読み分け

| ファイル | いつ読むか |
|---|---|
| [references/records.md](references/records.md) | リストへデータを追加・変更する前（レコード形式の正） |
| [references/bullet-program.md](references/bullet-program.md) | 弾プログラムを書く・op を足すとき |
| [references/vocabularies.md](references/vocabularies.md) | 種別・create_type・コスチューム接頭辞の語彙を引くとき |
| [references/naming-and-costumes.md](references/naming-and-costumes.md) | 名前を付ける/変える、コスチュームを登録するとき |
| [references/constraints.md](references/constraints.md) | TS にロジックを書く前、新概念の設計前（制約表） |
| [references/investigation-and-tools.md](references/investigation-and-tools.md) | 着手時の調査計画、sb3 を直接触るとき |

## 4. 不変原則

1. **実測してから触る。** ただし再実測の前に TACT-AIM-BOT の構造化データ
   （全51リストの意味スキーマ）を引く。食い違ったら実物を正にする
   （→ investigation-and-tools.md）。
2. **順序は データ → ロジックフック → コスチューム → テスト → sb3 再生成 → push。**
3. **仕様の数値・デザインは作者が決める。** 未指定は仮置きとして実装し、
   報告で「仮置き」と明示する。勝手に確定しない。
4. **名前の解決先は経路ごとに決まる**（idx10=プログラム名、idx12=発射音名。
   → naming-and-costumes.md）。登録先は対象 repo の実物で確認する
   （distilled は assets.ts のみ、MOD repo のマニフェストは別扱い）。
   制約は表で確認する（→ constraints.md）。逸話ではなく規則として適用する。
5. **クラウド申告は信用しない。** 新規の同期・判定は受信側クランプと整合チェックを
   既定にする（→ constraints.md の信頼境界）。
6. GitHub 書き込みは集約: 実装と検証を全部終えてから commit / push は各1回。
   MOD 側の共有ノート（MYTHOLOGY_NOTES.md 等）に結果を残す。

## 5. 共通検証ゲート（Coding mode。全て通過して初めて push）

```sh
# 0. 静的検証器（この repo の scripts/。データ整合はここで落とす）
node <MOD-SKILLS>/scripts/check-records.mjs .
node <MOD-SKILLS>/scripts/check-names.mjs .
node <MOD-SKILLS>/scripts/check-bullet-program.mjs .
node <MOD-SKILLS>/scripts/check-costumes.mjs . --require <追加した名前>
# 1. ビルドとテスト（テストは dist/ を import するので tsc が先）
npx tsc && npm test
# 2. Pen_All を編集した場合のみ
npm run detranspile:check-distilled   # 差分が意図した変更だけか
# 3. sb3 再生成と往復（詳細と切り分けは tact-aim-sb3-round-trip）
mkdir -p out && npm run detranspile:build-distilled
python3 tools/validate_sb3.py out/*.sb3   # 0 issues
bash tools/verify-distilled.sh            # BOOT TEST: PASS
```

- tact CLI がある環境では 0〜3 を `tact verify` / `tact build` に寄せてよい
  （順序は CLI 側に固定されている）。
- 起動ダイジェストが変わるのはデータ追加では正常。ただし再基準化は
  「新旧 G 全項目の比較で、差分が追加データ由来のリスト長と中身だけ」を
  確認してから（手順は tact-aim-sb3-round-trip）。
- 件数を直書きしている既存テストの期待値も新しい件数へ更新する。
- push 前の一覧確認は `checklists/add-content-checklist.md`。
