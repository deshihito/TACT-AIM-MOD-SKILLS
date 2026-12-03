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

## 1. 調査

- 流用元にする既存武器（同種別・同挙動）を1つ決め、その Item レコード・
  弾プログラム・コスチューム構成を全部読む。
- 発射経路（Weapon_motion → Shot__c）と、近接なら Sword damage の扱いを確認する。

## 2. データ（形式は親 references/records.md と bullet-program.md）

1. Item_list に14フィールド追加。特に:
   - idx10 は**弾プログラム名**。自名でなくてよい（既存16件が別名を指す）が、
     Bullet_name / プログラムとして解決できる名前であることを確認する
     （ガード系等の例外は naming-and-costumes.md）。
   - idx6=`"1"` がスコープ旗、idx5 がスコープ係数。スコープ中はカメラが
     マウス×係数へ寄り、ズームが距離連動する。
   - idx11（create_type）の語彙で既存の特殊処理（マズル・煙等）を流用できる。
     語彙と判定順は references/vocabularies.md。撃たれるプログラムは
     レコード名ではなく **idx10** で決まる。
2. English_weapon_name に1件追加（件数一致は check-records / check-names で検証）。
3. Bullet_list にプログラム追加。アリティと生成物の言及順序は
   bullet-program.md の規則に従い、`check-bullet-program` で検証する。
   登録（Bullet_name）は Set_val が起動時に自動構築するため手動追加は不要。
   手順の詳細は tact-aim-add-bullet。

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
- **発射経路は非対称**: 自機の Shot__c（combat.ts:9）は音量・連番・残弾消費・
  My_shot 記録だけで**弾を生成しない**。生成はクラウド受信側
  Load_cloud_data（cloud.ts:390-394）→ Player_shot → Shot_create でのみ起きる。
  テストで発射を検証するときは受信側の経路で駆動する。
- **create_type と弾名は別物**: Shot_create の分岐は create_type のキーワード
  （普通 / 設置 / 中央 / 魔法 / ガード等）で決まる。アイテムに無い弾を撃つときは
  Shot_create(弾名, "普通", dir) とし、生成された末尾レコードを必要なら移動する。
  Player_shot は復号した発射の再現用なので直接発射には使わない。
- 新規手順は作れない等の制約は親 references/constraints.md。

## 4. 発射音・コスチューム

- 発射音は idx12（**発射音名**）と同名のサウンド（PEN_ALL_SOUNDS 登録名）。
  無いと無音。登録は naming-and-costumes.md（MOD repo のマニフェストに
  `"sound": true` を使うかどうかは対象 repo の仕組みに従う）。
- コスチュームは held / @ / * の3種＋弾の `:名前`（任意）。`*` の連続ブロック規則と
  登録箇所は naming-and-costumes.md、作り方は tact-aim-svg-costumes。

## 5. テスト

- 静的検証: `check-records` / `check-names` / `check-bullet-program` /
  `check-costumes --require <新武器名>` を先に通す。
- 挙動テスト: Weapon_name.itemNum（新武器）= 期待位置、プログラムの値、反動比、
  連鎖の発火/取消を検証する（`tests/pen-newcontent.test.mjs` の型）。
- その後のゲートは親スキルに従う。
