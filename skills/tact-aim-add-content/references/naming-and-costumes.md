# 名前一致とコスチューム登録

いつ読むか: 武器・アイテム・キャラ・バフの名前を付ける/変えるとき、
コスチュームを登録するとき。検証: `node scripts/check-names.mjs <repo>` /
`node scripts/check-costumes.mjs <repo>`。
接頭辞の網羅表は vocabularies.md。出典は distilled（16.9）。
MOD repo 固有の仕組み（マニフェスト等）はその旨を明記して分ける。

## 名前の解決経路（規則）

| 経路 | 引く側 | キー |
|---|---|---|
| 弾の実行 | Bullet_action | レコード名 = プログラム名 |
| 弾の描画 | Draw_bullet | `":" + レコード名` のコスチューム（**任意**。無くても動作し、Stamp だけスキップされる） |
| 発射の復号 | Load cloud data → Player_shot | Item_list **idx10（弾プログラム名）** を weapon として渡す（cloud.ts:391） |
| 発射音 | Make_sound | Item_list **idx12（発射音名）** を名前引き（world.ts:1053-1056） |
| キャラ詳細 | ツリー描画 | `名前 + " banner"` |

- **idx10 は自名でなくてよい**。既存16件が別名を指すのが正規
  （ロケットランチャー→`ロケット` 等）。idx10 が Bullet_name / プログラムと
  して解決できない場合は原則ミスだが、ガード系・create_type キーワードは
  Shot_create が実名を組み立てる正規の例外（distilled に9件）。
  check-names が個別に警告する。
- 旧規則の訂正: 「武器名 = プログラム名 = 登録名を完全一致」は誤り。
  一致が要るのは「プログラム名（Bullet_list のレコード名）」と
  「それを指す側（idx10 / 生成物言及）」の間だけ。
- 言語は統一する。英語名の武器はプログラム名・登録名も英語名で揃える。

## 見た目の系統

| 系統 | 名前 | 引く側 |
|---|---|---|
| 手持ち | 素名（held）/ `@名前` | draw.ts:444 / draw.ts:897 |
| 飛翔体・設置物 | `:名前` | combat.ts:89（任意） |
| 販売 | `*名前` | ショップ走査（下記） |
| バフ | `^名前` | draw.ts:1191 |

- hand+ は Pen センチネルで未登録時に hand へフォールバックする
  （draw.ts:412-421）ので必須ではない。Pen センチネルの説明は
  vocabularies.md。

## ショップの連続ブロック規則

- 品揃えは `*` コスチュームの**連続ブロック**で決まる: Set_val が `*Gun` から
  nextCostume を辿り、名前に `*` を含む間ループする（world.ts:486-515）。
- 実測ブロックは assets.ts:406（*Gun）〜535（*BP-080）、終端は Cat banner。
  *Gun より前には *スキルカード群（383-405）が走査外にあり、終端直後にも
  *4件（537-540）がブロック外に実在する。**ブロック外 = 店に並ばない**が、
  原作でも意図的に外に置かれたものがある。意図せず外れたのか仕様かは
  報告で区別する。
- 新カードは必ずブロック内（既存の同系統カードの直後）に置く。

## 登録箇所（distilled の正）

- distilled の登録は **Pen_All/assets.ts のみ**:
  PEN_ALL_COSTUMES（assets.ts:5〜、約1,048エントリ）と
  PEN_ALL_SOUNDS（assets.ts:1055〜、約116エントリ）を state.ts:203-205 が
  取り込む。`src/distilled/Pen_All.ts` は再エクスポート3行で表を持たない。
  `src/generated/Pen_All.ts` は transpile.py の自動生成で**編集禁止**。
- **distilled の detranspile.mjs buildSb3 はコスチューム/サウンドを注入しない**
  （原作 project.json の blocks だけ差し替え、costumes/sounds 配列と zip 資産は
  原作のまま通す）。新規コスチュームを distilled TS に足しても sb3 には出ない。
- サウンドの新規登録は PEN_ALL_SOUNDS へ1行追加＋assets/*.wav。
  idx12 の名前と一致させる（一致しないと無音）。

### MOD repo 側の仕組み（編集先 repo の事情。distilled の規則ではない）

- MYTHOLOGY 等の MOD repo では `tools/mythology-costumes.json`（マニフェスト）が
  detranspile フックで sb3 へ資産を注入する。対象 repo にマニフェストがある
  場合はそちらの規則（`"after"` アンカー等）にも従う。check-costumes は
  マニフェスト ↔ Pen_All の一致を検査する。
- 生成スクリプト（make_new_costumes.py 等）も MOD repo 固有。使う場合は
  対象 repo の実物を確認してからにする。

## 種類別必須セット

| 対象 | 必須 | 無いときの failure mode |
|---|---|---|
| キャラ | body / hand / banner（body+ はフォールバックあり） | banner 無し = ツリー詳細が無言で出ない |
| 武器 | held（素名）/ @ / * | * がブロック外 = 店に並ばない |
| 弾・設置物 | （`:名前` は任意） | 無くても動作する。見た目だけ Pen で描かれない |
| ガード | Guard 引数が指す接頭辞名（C 固定ではない） | プログラム側の指定と一致させる |
| バフ | `^<バフ名>` | アイコン表示が化ける |
| 発射音 | idx12 と同名サウンド | 無音 |

欠けが許容されるものもある（`<名前`、`:名前`、`×名前` 等）。必須かどうかは
上表と流用元の構成で判断し、check-costumes の `--require` で個別に固定する。
