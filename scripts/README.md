# scripts — TACT-AIM MOD 静的検証器

依存ゼロの Node ESM。Coding mode の MOD リポジトリ（`src/generated/lists/stage/*.ts` +
`src/distilled/Pen_All.ts`（分割版は `Pen_All/` 配下も可） + `tools/mythology-costumes.json`）を対象に、
スキル本文で「確認せよ」と書かれていたデータ整合を機械検査する。

```sh
node check-records.mjs <mod-repo>
node check-names.mjs <mod-repo> [--signal 信号系アイテム名,...]
node check-bullet-program.mjs <mod-repo>
node check-costumes.mjs <mod-repo> [--require 名前,...]
node test-fixtures.mjs   # 検証器自体の自己テスト（正常系0件 / 違反系は全検出）
```

終了コード: エラーがあれば 1。警告は 0。

| script | 見るもの |
|---|---|
| check-records | Item 14（終端 `""`）/ Character_2 15 / Character_tree 10 / Buff 20 のレコード長、English_weapon_name 件数 = Item 件数、Buff 表と Buff_name の位置対応 |
| check-bullet-program | 弾プログラムのアリティ（特に Length の生成物スロットに op名が食われていないか）、生成物の言及順序（最初の一致がレコード先頭か） |
| check-names | プログラムの Bullet_name 登録、idx10 の整合（`--signal` 指定アイテムは自名でないとエラー、それ以外は警告）、English 件数 |
| check-costumes | マニフェスト → Pen_All の登録一致（2箇所登録）、`*` 連続ブロックの長さと `--require` 名のブロック内判定、`:名前` / `^名前` / banner の欠け（警告） |

## 範囲の限定（正直な制約）

- 対象は Coding mode のレイアウトのみ。TurboWarp mode（sb3 単体）の検査は
  tact CLI の verify / sprite check の担当で、ここでは扱わない。
- check-names の idx12 は create_type・効果名が正規に入るため、プログラム名で
  ないものは件数の警告に留める。新武器の idx12 = 自プログラム名は目視と
  check-bullet-program 側で担保する。
- check-costumes の `:名前` 等の欠けは、原作時点で欠けが許容されるものがあるため
  既定は警告。新規追加分は `--require` でエラーに固定する。
- check-bullet-program の「最終 op の引数不足」は、レコード末尾で打ち切られる
  既存プログラムがあるため警告に留める（実データの Other kill が該当）。

## 実データでの既知の検出（2026-12-03、TACT-AIM-MYTHOLOGY）

- check-records: **エラー1件** — Buff 位置32で表が「知覚上昇」、Buff_name が
  「視野アップ」で、表側に「視野アップ」のレコードが無い（既存データの不整合。
  今回の再編で直す対象ではなく、MOD 側で要判断）。警告1件 — Buff 表82件 vs
  Buff_name 75件（表のみの追加分7件）。
- check-bullet-program: エラー0件。警告2件（Other kill の最終 Delete、
  既知例外 IF END の言及順序）。
- check-names: エラー0件、警告29件（idx10 が自名と違う既存アイテム17件など）。
- check-costumes: エラー0件（マニフェスト110件は全て Pen_All に登録あり、
  `*` 連続ブロックは164件）、警告2件。
