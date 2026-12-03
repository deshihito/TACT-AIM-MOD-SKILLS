# 弾プログラム文法（Bullet_list）

いつ読むか: Bullet_list にプログラムを新規追加・変更するとき。op を足すとき。
検証: `node scripts/check-bullet-program.mjs <repo>`（アリティ＋言及順序を機械検査）。
出典: distilled の Bullet_action（combat.ts:1297-）/ Set_bullet_val と
全185レコード・6,203トークンの機械パース（2026-12-03）。

## 実行モデル

- 解釈器 Bullet_action がプログラムを1命令ずつ実行する。op のアリティは
  Set_bullet_val(N) の N で決まる。
- 弾レコード T のフィールド: 1=所有者ID / 2=種別名 / 3=X / 4=Y / 5=向き /
  6〜9=汎用値 / 10=主にガード番号。引数内の `[6` 等は T への参照。
- op 名の照合は大文字小文字を無視する（runtime の equals）。
- レコードは名前＋トークン列のフラット列。登録は Set_val が起動時に
  Bullet_list から自動構築する（records.md）。

## 完全アリティ表（引数数と意味）

| op | 引数 | 意味 |
|---|---|---|
| Step | 1 | [速度]。T[5] 方向へ speed×FPS_temp |
| Roll step | 1 | Step の方向が T[6] |
| Search first | 2 | [対象種別 E/T/U/M, 音量閾値]。最寄りを First_number/First_distance へ |
| Homing / Team homing / Roll homing | 2 | [速度, 旋回量]。対象は敵/味方/方向は T[6]。**Mouse homing は存在しない** |
| Distance IF | 2 | [距離上限, 対象種別]。First_distance < 引数1 なら成立 |
| IF | 3 | [左辺, 右辺, 演算子]。演算子は `<` / `=` / `%`（% は周期条件） |
| ELSE / IF END / Hit IF | 0 | IF の反転 / ラッチ解除 / 直前の命中フラグで成立 |
| CS val | 3 | [フィールド番号, 値, 型]。型: C=値×FPS_temp を加算 / S=代入 / M=そのまま加算 / *=乗算 / G<nn>=nn刻みスナップ / 数値=割合で接近 |
| Sound | 1 | [音名] |
| Draw bullet | 3 | [色（"-"=#ff6b00）, 長さ, 太さ]。軌跡線。16.9 新設 |
| Stamp / Team stamp | 3 | [コスチューム名, 大きさ, GHOST値] |
| Screen stamp | 3 | [コスチューム名, 値2, 値3]（値2/3 の消費側の意味は未確認） |
| Mine stamp | **2** | [コスチューム名, 大きさ]。味方と Golden_Bot にだけ GHOST 付き表示。**旧表の3引数は誤り** |
| Color | 1 | [COLOR エフェクト値] |
| Bush | 1 | [半径]。自機が半径内なら隠蔽 |
| Set position | 2 | [向きオフセット角, 距離]。所有者座標＋オフセットへ代入 |
| Set length | 2 | [書込先フィールド, 最大距離]。壁を辿った到達距離を書く |
| Round slide | 3 | [値の出所, 対象フィールド, 反転量] |
| Draw laser | 4 | [色（"-"=描かない / "Fire"=炎）, 長さ, 太さ, 透明度] |
| Laser | 6 | Draw laser の4引数＋2。命中判定とダメージを含む |
| Sword damage | 4 | [ダメージ係数, 射程, 弧の半角, ノックバック]。係数>=1 で所有者の攻撃倍率と乗算 |
| Damage | 9 | [ダメージ, 判定距離, 範囲フラグ, 生成物名, 生成物値1..5]。負数=回復。生成物名が `ND`/`ON` のとき命中後の Delete をしない |
| Break wall / Delete | 6 | [生成物名, 生成物値1..5] |
| Create | 7 | [生成物名, **向きオフセット**, 生成物値1..5]。**引数2は生成物値ではない**（T[5] へ加えてから生成し、戻す） |
| Length | 8 | [カウンタフィールド, 上限, 生成物名, 生成物値1..5]。毎フレーム カウンタ += 1×FPS_temp、上限超過で Delete |
| Guard | 8 | [耐久上限, 蓄積フィールド番号（通常6）, 摩耗率, 破壊時生成物, 摩耗カウンタフィールド番号（通常7）, スタンプ接頭辞（"-"=空）, 押し戻し量, 色 or "S"] |
| Put buff | 3 | [バフ名, 持続フレーム, 確率%]。**命中時のみ**確率判定 |
| Put buff+ | 5 | Put buff + [範囲（0=所有者本人）, 対象 T=味方/E=敵] |
| Skill point / Shield / Auto heal | 1 | [加算量] |
| About 系（About damage val 等） | 0 | 名前に "About" を含む op は専用ハンドラへ丸ごと分岐する複合振る舞い |

頻度（実測）: CS val 228 / IF 174 / IF END 114 / Length 99 / Damage 85 /
Break wall 64 / Delete 62 / Stamp 62 / Step 60 / Put buff+ 35 / Homing 25。

## 生成物の規則

- 「生成物×6」は **名前1＋値5**（Delete の6引数）で、生成されるレコードは
  原則 **1件**。複数化するのは Create 内の特殊名だけ
  （飛び散り爆発、クレイモア爆発、ガード破壊 等、combat.ts:631-756）。
- `"-"` の意味は場所で違う:
  - 生成物名が `"-"`: 生成物なし（Create が素通り）。弾の消滅だけ起きる
  - Damage の生成物名欄: `ND` / `ON` が Delete 抑止の特殊値
  - Break wall の引数が `"-"`: 生成物を出さず、弾は壁で消える
  - Draw bullet / Draw laser の色 `"-"`: 既定色 / 描かない

## 言及順序（定義順の規則）

- 生成物として言及される弾は、**最初に言及するプログラムより前に定義**する。
  itemNum は最初の一致で解決されるため、言及が先だとプログラムとして
  実行されない。実測の既知例外は IF END の1件のみ。
  check-bullet-program が検査する。

## 型カタログ（代表プログラム）

- 通常弾（ピストル）: Draw bullet + Step + Length + Damage + Break wall の基本形
- 誘導型（追尾ミサイル）: Search first + Homing。Length/Damage/Break wall の
  3経路すべてが同じ生成物「爆発」を指す
- 最短形（エンジンライフル）: Length を持たない（寿命なし=壁か命中まで飛ぶ）
- 近接（大剣）: Sword damage + Length（寿命14フレーム）
- 設置（地雷）: Mine stamp + Length + Damage（ダメージ値0=踏んだ判定専用、
  実ダメージは生成物「爆発」側）
- 条件付き設置（Sマイン）: IF + Stamp/Mine stamp 切替 + Distance IF で起爆。
  **起爆は Length 時間 / Distance IF が原作の型**。信号方式は distilled に無い
- 母機型（KIPI）: Set position + Length + IF の周期条件（%）で子弾を Create
- 複合型（ヒーリングゾーン）: Length + 負ダメージ（回復、ON で消えない）+
  Put buff+

## 弾の生成経路（4系統）

1. Fire（cloud.ts:1222）
2. Shot_create の create_type 分岐（combat.ts:2022-）
3. Create op（combat.ts:618-）
4. 砲台ギミックの直接 add（draw.ts:2010,2036）

描画・実行: Draw_bullet（combat.ts:60）が `":" + 種別名` でコスチュームを引き、
プログラムを解決・実行する。`:コスチューム` は**機能上任意**（assets.ts に
`:` 付きは69件のみ、116件は無しで動作。切替失敗時は Pen センチネルで
Stamp をスキップ、combat.ts:89-93）。

## 単体弾の追加手順

tact-aim-add-bullet が正。要点だけ:

1. Bullet_list へレコード追加（登録は自動）
2. **スポーン側が必須**: 既存プログラムの生成物言及 / Fire 呼び出し /
   ギミック直接 add / Shot_create の C・S 前置ガード名 のどれかで
   出現経路を作らないと、登録されても一切出ない
3. 定義順: 言及する側より前に置く
