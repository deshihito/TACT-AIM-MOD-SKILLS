---
name: tact-aim-extend-pen-all
description: TACT-AIM 系 MOD で Pen_All（TS）に新しいロジックを差し込むときに使う。継承チェーンと手順目録、フック型カタログ9型（A〜I）、状態の置き場所（Pen フィールド86件 / G）、detranspile 制約の実測表。新規メソッドが黙って落ちる条件まで。制約の正は tact-aim-add-content の references/constraints.md。
---

# Pen_All を拡張する（フックの型と状態の置き場所）

対象・原則・検証ゲートは親スキルに従う。出典は distilled（16.9）の
`src/distilled/Pen_All/` 分割版9ファイル（計13,805行）。

## 1. 構造

- 継承チェーン **State ← Cloud ← World ← Combat ← Draw ← UI ← Pen_All** で
  1クラスに合成される。全82手順+16スクリプト。
- 新規メソッドには `Pen_All/types.ts` の `PenAllMethods` 宣言追加も対になる。
  ただし宣言しても blockmap 未登録なら sb3 へ落ちない（§4）。

## 2. 状態の置き場所

| 置き場所 | 実測 | 備考 |
|---|---|---|
| Pen クラスフィールド | 86件（state.ts:113-200）。スカラー any 57 + SList 29 | 新規フィールドは宣言すれば新規 Scratch 変数化される。新規 SList は初期値の内容一致で対応づけ失敗するとエラー |
| うち `a`〜`i` | 他スプライトから varByName で読まれる受け渡し IF | **改名不可** |
| G（globals） | スカラー97 + リスト51（globals.ts:57,232） | |
| 死んだフィールド `a_2`〜`e_2` | 流用可否は**未確認** | 使う前に作者確認 |

## 3. フック型カタログ（distilled 実在構造から）

新しいロジックは新規手順ではなく、既存手順のこの形の位置へ差し込む。

| 型 | 形 | 実例 |
|---|---|---|
| A | All 末尾のゲート付き tick | index.ts:1090-1092 |
| B | 手順末尾の無条件後始末 | combat.ts:1252 |
| C | Damage 蓄積段の分岐内 | combat.ts:544-600 |
| D | Draw_bullet の決済区間 | combat.ts:148-171。16.9 で集約された正規の決済点。**末尾で蓄積カウンタを必ず0リセット** |
| E | 発射時 | Shot__c / Player_shot 周辺 |
| F | 描画手順末尾のフラグ消費型発動 | draw.ts:1605-1628（Draw_skill_gage の Fキー発動） |
| G | Set_val の初期化書込 | world.ts:308-366 |
| H | Bullet_action / Shot_create のデータ駆動命令分岐 | op / create_type の分岐追加 |
| I | 単一窓口への委譲 | Put_buff（world.ts:993）等の既存窓口を経由させる |

- 迷ったら I（既存の単一窓口）> H（データ駆動）> A（ゲート付き tick）の順で
  既存経路への相乗りを優先する。受信側の変更が不要な形が最も壊れない。
- タイマーは設定経路1箇所だけ（add-weapon の規則と同じ）。

## 4. detranspile 制約（実測の要約。正は constraints.md）

- 新規手順は blockmap 未登録だと**黙って落ちる**。既存手順から呼ぶと
  `yield* unknown method`（detranspile.mjs:1533）でビルド停止。
  どちらも「TSテストは通るのに sb3 で動かない/落ちる」形になる。
- Math.min 不可。Math.max は式位置の単独使用不可で、回数イディオム
  `Math.max(0, Math.floor(N(x)))` 専用処理のみ。
- 三項演算子は**式位置では即エラー、文位置では if_else 展開され可**
  （入れ子実例あり。深さ限界は未確認）。
- break / continue・裸ブロック文はハンドラ無しで `stmt kind` エラー。
- ローカル変数/関数はインライン展開で可。
- 宣言済み新規フィールドは新規 Scratch 変数化される。新規 SList の
  対応づけ失敗はエラーになる。

## 5. 毎フレーム処理の差し込み

- All の tick（型A）か、描画手順末尾のフラグ消費（型F）が既存の置き場所。
- 描画系手順には warp のものがある（Draw系の warp 一覧は未確認）。
  warp 手順内では待ち・タイミング依存の処理を置かない。
- 状態は「残りフレーム数 + 表示内容」を Pen フィールドで持つ（型F の流儀）。

## 6. テスト

- TS テストだけでは不十分: **detranspile 後の sb3 に処理が入っていること**を
  構造検証と起動テストで確認する（tact-aim-sb3-round-trip）。
  無言落ちは TS 側では検出できない。
- その後のゲートは親スキルに従う。
