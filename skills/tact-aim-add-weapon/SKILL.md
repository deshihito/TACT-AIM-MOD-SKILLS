---
name: tact-aim-add-weapon
description: TACT-AIM 系 MOD へ新しいメイン武器を追加するときに使う。バランス設計ゲート、Item_list/Bullet_list へのデータ追加、反動・連鎖などの特殊挙動、発射音、ショップカード配置まで。形式の正は tact-aim-add-content の references/、SVG は tact-aim-svg-costumes を併用する。
---

# TACT-AIM 系 MOD へ新武器を追加する

対象・原則・検証ゲートは親スキル `tact-aim-add-content` に従う。数値は作者が決める。

## 0. バランス設計ゲート（データを置く前に通す）

作者の方針（2026-11-30）: **最強武器は作らない。高ダメージは代償とセット。**

- 評価軸は単発ダメージだけではない: 価格 / DPS / リロード / 特殊効果 / 持続 /
  ホーミング / 壁貫通を並べて既存武器と比較する。TACT-AIM-BOT の構造化データで
  既存性能を引いてから置く（→ 親 references/investigation-and-tools.md）。
- 高ダメージにしたら代償を明示する（射程が短い、発射後にデバフ、価格が高い等）。
  代償のない高性能は設計ゲートで落とす。
- 編成はメイン/サブ5枠・複数所持なし・購入はマネー、が前提の経済であることを
  価格付けで意識する。
- 数値の最終決定は作者。ここで作るのは比較表と仮置き値まで。

<<<<<<< HEAD
1. `Item_list.ts` に 14 フィールド追加:
   [名前, 種別, idx2（重量系）, 価格, idx4, idx5（idx6=1 のときズーム）,
   スコープ旗 idx6, idx7, idx8, サウンド id idx9, コスチューム名 idx10,
   **挙動文字列 idx11**, 弾名 idx12, `""`]
   - 価格欄の `"mMM"` は季節限定表記。
   - **idx10（コスチューム名）は重要**: 発射の復号（Load cloud data → Player_shot）は
     武器名として idx10 を渡す。Shot_create で武器名に依存する処理を持つ武器は、
     idx10 を必ずアイテム名自身にすること（ズレると信号が通常発射に化ける事故が起きる）。
   - スコープ対応武器は idx6 = `"1"` がフラグ、idx5 がスコープ係数
     （例: 銛スナイパーは idx5=3, idx6=1）。スコープ中はカメラがマウス×係数へ寄る。
2. `English_weapon_name.ts` に英語名を1件追加（件数が Item_list と一致すること）。
3. `Bullet_list.ts` に弾プログラムを追加（`""` 終端の可変長レコード）。
   - 近接は `["名前", "Sword damage", ダメージ係数, 射程, 弧度, ノックバック,
     "Length", 6, 14, "-"×6, ""]` が大剣の型。ダメージ係数は発射者の
     攻撃倍率（クラウド field 24）と掛け算される。
   - **命令アリティを厳守する**（実測の早見は親スキル末尾）。特に Length は
     [フィールド, 上限, 生成物×6] の **8 引数**。`[Length, 7, 60, "Damage", ...]` と
     書くと Damage 命令が生成物に食われ、寿命切れで `"Damage"` という名のレコードに
     化けて、プログラムを引けず先頭（ピストル）のプログラムで動く
     「ダメージ25の見えない幽霊弾」になる。寿命で素消えさせたい場合は
     生成物に `"-"`×6 を明示する。ピストルのプログラムが正形の見本。
     新規プログラムはアリティ表でパース検証してから入れる。
4. `src/distilled/Pen_All/state.ts` の `Bullet_name` SList の末尾に弾名を追加。
=======
## 1. 調査
>>>>>>> b99935b (スキル構造最適化: 親をルーター化し references/ へ分離、検証器 scripts/ を新設)

- 流用元にする既存武器（同種別・同挙動）を1つ決め、その Item レコード・
  弾プログラム・コスチューム構成を全部読む。
- 発射経路（Weapon_motion → Shot__c）と、近接なら Sword damage の扱いを確認する。

## 2. データ（形式は親 references/records.md と bullet-program.md）

1. Item_list に14フィールド追加。特に:
   - idx10: 武器名依存の処理を持つなら自名必須（規則は naming-and-costumes.md）。
   - idx6=`"1"` がスコープ旗、idx5 がスコープ係数。スコープ中はカメラが
     マウス×係数へ寄り、ズームが距離連動する。
   - idx11 の挙動文字列で既存の特殊処理（マズル・煙等）を流用できる。
     レコード名 = アイテム名になるため、引くプログラムは自名のものになる。
2. English_weapon_name に1件追加（件数一致は check-records / check-names で検証）。
3. Bullet_list にプログラム追加。アリティと生成物の言及順序は
   bullet-program.md の規則に従い、`check-bullet-program` で検証する。
4. Pen_All の Bullet_name 末尾に弾名を追加（分割版では `Pen_All/state.ts`）。

## 3. 特殊挙動の型

- **反動で飛ぶ**: 挙動文字列に `近接反動NN`。推進力 = 50 − NN。比率で決める
  （基準武器の推進力×倍率 → NN を逆算）。反動は発射ごとの照準方向へ掛かる。
- **連射・連鎖**: Weapon_motion（毎フレーム）に tick を置き、
  `Shot__c(G.Inventory, true)` のように Full へ真を渡すと強制発射できる。
  発射は記録され受信側は発射者の現在照準で復号するので、連鎖の向きは
  発射ごとにマウスで制御できる。持ち替え検知は
  `G.Inventory_2.item(G.Inventory + 1)` と装備名の比較。連鎖は持ち替えで取消す。
- **タイマーは設定経路1箇所だけ。** Shot_create と Player_shot の両方で同じ
  タイマーを立てると発射のたびにリフレッシュされ実質無期限になる。
  時間で解除される挙動は、タイマー設定を突入の1箇所だけに置く。
- **create_type と弾名は別物**: Shot_create の分岐は create_type のキーワード
  （普通 / 設置 / 中央 / 魔法 / ガード等）で決まる。アイテムに無い弾を撃つときは
  Shot_create(弾名, "普通", dir) とし、生成された末尾レコードを必要なら移動する。
  Player_shot は復号した発射の再現用なので直接発射には使わない。
- 新規手順は作れない等の制約は親 references/constraints.md。

## 4. 発射音・コスチューム

- 発射音は idx12（弾名）と同名のサウンド。無いと無音。新規合成音は
  manifest に `"sound": true` で登録する。
- コスチュームは held / @ / * の3種＋弾の `:名前`。`*` の連続ブロック規則と
  登録2箇所は naming-and-costumes.md、作り方は tact-aim-svg-costumes。

## 5. テスト

- 静的検証: `check-records` / `check-names` / `check-bullet-program` /
  `check-costumes --require <新武器名>` を先に通す。
- 挙動テスト: Weapon_name.itemNum（新武器）= 期待位置、プログラムの値、反動比、
  連鎖の発火/取消を検証する（`tests/pen-newcontent.test.mjs` の型）。
- その後のゲートは親スキルに従う。
