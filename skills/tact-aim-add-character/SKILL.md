---
name: tact-aim-add-character
description: TACT-AIM 系 MOD へ新しいキャラクターを追加するときに使う。Character_2 / Character_tree のレコード追加、ツリー連結、起動時上書きとの衝突、常時発動系の特殊能力フック、banner と神話スキンまで。形式の正は tact-aim-add-content の references/records.md、SVG は tact-aim-svg-costumes を併用する。
---

# TACT-AIM 系 MOD へ新キャラを追加する

対象・原則・検証ゲートは親スキルに従う。ステータス・解放条件・二つ名は作者が決める。

## 1. 調査

- Character_2 / Character_tree の形式（records.md）と、`G.Character`
  （0始まりレコードオフセット）の使われ方、ダメージ決済の位置を確定させる。
- TACT-AIM-BOT の構造化データで既存キャラの性能表を引いてからステータスを置く。

## 2. データ

1. Character_2 に15フィールド追加（records.md）。
2. Character_tree に10フィールド追加:
   - リンク = 親レコードの0始まりオフセット。既存の親子2〜3組を実測して決める。
   - 座標は親の近くで既存ノードと重ならない空き（間隔はおおよそ100〜120刻み）。
   - 解放種別は評価できる既存文字列を再利用する。新種別は作者の判断事項。
3. スキル名は既存スキルを指すこと。スーパーはスキル番号（Skill_2 の並び順）で
   SUPER_EFFECTS と対応するので、既存スキルの再利用なら自動で同じスーパーが付く。
   新スキルは Skill_2 追加＋SUPER_EFFECTS 同位置追加＋実装が必要で、作者の判断事項。

## 3. 起動時上書きとの衝突（規則）

- Pen_All の初期化は作者専用枠を tree の決め打ち位置へ書く。**レコード追加のたびに、
  新キャラの位置がその書込先インデックスと衝突しないか確認する。** 衝突する場合は
  書込先を後ろへずらす。
  failure mode: 確認を怠ると、新キャラの tree レコードが起動時に専用枠で上書きされる。
- 検証は `check-records` の長さ検査に加え、初期化コード側の決め打ち位置を目視する。

## 4. 特殊能力のフック

- 常時発動系（防御○○%等）はダメージ決済（Bullet_damage / Bomb_damage へ
  Buff_effect[3]/[4] を掛ける箇所）の直前で `G.Character_name` を見て係数を
  差し替えるのが既存の流儀。
- 床仕様（constraints.md）: 弾は最低1、爆発は床なし。「100%軽減」でも弾は1ずつ
  通ることを仕様として報告に書く。

## 5. コスチューム

- body / body+ / hand / banner の4種＋神話 ++。作り方は tact-aim-svg-costumes、
  登録規則は naming-and-costumes.md。
- 既存キャラの流用・変形は `tools/make_new_costumes.py` に処理を足す
  （再生成で Pen_All 登録行とマニフェストを差し替える）。登録位置は流用元キャラの
  同種コスチュームの直後が既存の並び。
- **banner は必須**（無いとツリー画面でキャラ詳細が無言で出ない）。

### バナー（キャラ詳細カード）

- ツリー画面でノードを選ぶと `Character_name + " banner"` がスタンプされる。
  名前が1文字でもずれると詳細カードが無言で出ない。
- 構造: 既存キャラの banner をコピーして作る。キャンバス 471×115、
  回転中心 (235.5, 57.5)。テキストは tspan 6個:
  **[英語名, 日本語の二つ名, フレーバー文 ×4行]**。位置で対応するので
  順番を崩さず中身だけ差し替える。
- 帯の色はそのキャラのテーマ色（SVG 内の図形側）。
- 二つ名とフレーバー文はユーザー向けコピー。起案は仮置きとして報告で明示する。

## 6. 神話スキン

- `tools/make_mythic_skins.py` の CHARS と CHAR_SPECS に追加する。個別の
  描き下ろしは CHAR_EXTRAS に足す。
- 生成の作り直し事故への対処（マニフェスト消失時の復旧順序）は
  naming-and-costumes.md の登録節。
- 描き下ろしの流儀は tact-aim-svg-costumes: 金色統一ではなく1体ずつ個別コンセプト。

## 7. テスト

- 静的検証: `check-records` / `check-costumes --require "<名前> banner"` 等。
- 挙動テスト: `tests/pen-newcontent.test.mjs` の型で、レコード内容・ツリー連結・
  フックの発火を検証し、`package.json` の test チェーンへ組み込む。
- その後のゲートは親スキルに従う。
