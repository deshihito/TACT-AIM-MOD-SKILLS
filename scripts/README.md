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
| check-bullet-program | 弾プログラムのアリティ（実装の完全表。Mine stamp=2、Mouse homing は存在しない）、特に Length の生成物スロットに op名が食われていないか、生成物の言及順序（最初の一致がレコード先頭か） |
| check-names | idx10（弾プログラム名）の整合: 自名と違うこと自体は警告に集約（正規16件）、プログラム/Bullet_name へ解決できない idx10 は個別警告（ガード系・create_type キーワードは正規の例外。distilled に9件）、`--signal` 指定アイテムは自名でないとエラー、English 件数。idx12 は発射音名なので検査対象外（旧版の「idx12 = プログラム名」前提の警告は誤りのため除去） |
| check-costumes | マニフェスト → Pen_All の登録一致（2箇所登録）、`*` 連続ブロックの長さと `--require` 名のブロック内判定、`:名前` / `^名前` / banner の欠け（警告） |

## 範囲の限定（正直な制約）

- 対象は Coding mode のレイアウトのみ。TurboWarp mode（sb3 単体）の検査は
  tact CLI の verify / sprite check の担当で、ここでは扱わない。
- check-names の idx10 は distilled 実測で意味を訂正済み（プログラム名。
  自名一致は不要）。新規武器の idx10 が解決先を持つかは警告の目視で担保する。
- check-costumes の `:名前` 等の欠けは、原作時点で欠けが許容されるものがあるため
  既定は警告。新規追加分は `--require` でエラーに固定する。
- check-bullet-program の「最終 op の引数不足」は、レコード末尾で打ち切られる
  既存プログラムがあるため警告に留める（実データの Other kill が該当）。

## 実データでの既知の検出（2026-12-03、TACT-AIM-MYTHOLOGY）

- check-records: **エラー1件** — Buff 位置32で表が「知覚上昇」、Buff_name が
  「視野アップ」で、表側に「視野アップ」のレコードが無い（既存データの不整合。
  MOD 側で要判断）。警告1件 — Buff 表82件 vs Buff_name 75件（表のみの追加分7件）。
  ※ distilled（16.9）では Buff_name は起動時 Set_val で表から再構築されるため
  静的リストはスナップショットであり、この不整合は distilled 意味論では
  起動時に解消する。MOD 側（16.8 系）が静的リストを正とするかは未確認。
- check-bullet-program: エラー0件。警告2件（Other kill の最終 Delete、
  既知例外 IF END の言及順序）。
- check-names: エラー0件、警告25件（idx10 が自名と違う既存アイテム17件の集約、
  解決できない idx10 の個別警告など）。distilled に対してもエラー0件を確認済み
  （idx10 未解決の正規例外9件は警告）。
- check-costumes: エラー0件（マニフェスト110件は全て Pen_All に登録あり、
  `*` 連続ブロックは164件）、警告2件。
