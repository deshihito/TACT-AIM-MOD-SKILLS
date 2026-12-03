---
name: tact-aim-add-bullet
description: TACT-AIM 系 MOD へ新しい弾（Bullet_list のプログラム）を単体で追加するときに使う。プログラム文法の完全アリティ、型カタログ、登録は自動だがスポーン側が必須という規則、生成経路4系統、定義順の規則まで。文法の正は tact-aim-add-content の references/bullet-program.md。
---

# TACT-AIM 系 MOD へ新しい弾を追加する

対象・原則・検証ゲートは親スキルに従う。武器に紐づく弾は
tact-aim-add-weapon、サブの弾は tact-aim-add-item と併用する。
ここは「弾だけを足す」場合の完全手順。

## 1. 調査

- 流用元にする既存プログラム（同型）を1つ決め、そのトークン列を全部読む。
  型カタログと完全アリティ表は references/bullet-program.md。
- その弾がどこからスポーンされるか（生成物言及 / Fire / ギミック直接 add /
  Shot_create のガード名）を先に決める。**スポーン経路が無い弾は作らない。**

## 2. データ追加

1. Bullet_list へ「名前, トークン列...」を追加する。
   - **登録は自動**: 起動時 Set_val（world.ts:426-443）が Bullet_name を
     再構築し位置表を作る。Bullet_name への手動追加は不要
     （静的リストは初期スナップショット）。
   - **定義順**: 生成物として言及される弾は、最初に言及するプログラムより
     **前に**置く（check-bullet-program が検査。既知例外は IF END のみ）。
2. アリティは bullet-program.md の完全表で確認する。頻出の間違い:
   - Mine stamp は **2引数**（3ではない）
   - Create の引数2は生成物値ではなく**向きオフセット**
   - Length の生成物スロットは名前1＋値5で1レコード分
   - **Mouse homing は存在しない**。ホーミングは Homing / Team homing /
     Roll homing の3種から選ぶ
3. スポーン側を作る（いずれか必須）:
   - 既存/新規プログラムの生成物スロット（Create / Length）から言及する
   - Fire 呼び出し側に名前を渡す
   - ギミックが Bullet へ直接 add する（砲台の型、draw.ts:2010,2036）
   - Shot_create の C・S 前置ガード名で作られる（ガード系）

## 3. 見た目（任意だが原則付ける）

- `:名前` コスチュームは**機能上任意**（無くても弾は動作し、描画の Stamp
  だけが Pen センチネルでスキップされる）。見た目が要るなら付ける
  （登録は naming-and-costumes.md、作り方は tact-aim-svg-costumes）。
- 名前を組み立てる接頭辞の網羅は references/vocabularies.md。

## 4. ドローン等の操縦体について

- 所有者追従＋周期 Create の型（KIPI）が distilled で最も近い実例。
  独立した「ドローン弾」の仕組みは distilled に実例がなく**未確認**。
  作る場合は KIPI 型を流用元にし、壁判定は `round(x/50) + "/" + round(y/50)` を
  Bullet_wall.contains で見る既存パターンを使う。

## 5. テスト

- 静的検証: `check-bullet-program`（アリティ＋言及順序）/
  `check-names`（プログラムの Bullet_name 登録は自動構築のため通常は警告のみ）。
- 挙動テスト: スポーン経路から実際にレコードが生成され、Bullet_action が
  実行されることを検証する（登録だけでは出ない）。
- その後のゲートは親スキルに従う。
