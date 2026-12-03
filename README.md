# TACT-AIM-MOD-SKILLS

TACT-AIM 系 MOD（`TACT-AIM-MOD` / `TACT-AIM-MYTHOLOGY` など）にコンテンツを
追加するための、エージェント向けスキル集です。

2026-12-03 に構造最適化済み: 親スキルはルーター化し、詳細は references/ に
分離、事故談は「規則 + 壊れ方 + 自動チェック」に変換、データ整合の確認は
`scripts/` の検証器に移しました。同日、distilled（TS版 16.9）を一次資料とする
深掘りリサーチで全フィールド意味・語彙・フック型を実測し直し、新規スキル3本
（弾 / バフ / Pen_All 拡張）と references/vocabularies.md を追加、既存記述の
誤り（idx7〜12 の意味、Mine stamp の引数、Buff スロット等）を訂正しました。
規則の出典は distilled のみ（MYTHOLOGY の実装は根拠に使わない）。

原作は uk-400 の Scratch 作品「TACT-AIM 16.8」（project 831274817）。
蒸留版（原作の純粋な TS 移植）には MOD の追加を入れず、MOD 側レポで行うのが原則です。

## 構成

| パス | 内容 |
|---|---|
| [skills/tact-aim-add-content](skills/tact-aim-add-content/SKILL.md) | ルーター: 形態判定（TurboWarp sb3直接 / Coding TS）、種類別振り分け、不変原則、共通検証ゲート |
| [skills/tact-aim-add-content/references/](skills/tact-aim-add-content/references/) | 詳細の正: records（レコード形式表）/ bullet-program（弾プログラム文法）/ vocabularies（create_type・種別・接頭辞の語彙表）/ naming-and-costumes（名前一致と登録）/ constraints（detranspile・クラウド・容量の制約表）/ investigation-and-tools（tact CLI・構造化データ・ID空間衝突） |
| [skills/tact-aim-add-weapon](skills/tact-aim-add-weapon/SKILL.md) | メイン武器: バランス設計ゲート、データ追加、反動・連鎖、発射音 |
| [skills/tact-aim-add-item](skills/tact-aim-add-item/SKILL.md) | サブ・アイテム: チャージ経済の実装式、設置・ガード、特殊武器モード、派生版 |
| [skills/tact-aim-add-bullet](skills/tact-aim-add-bullet/SKILL.md) | 弾（単体）: プログラム追加、スポーン必須の規則、定義順 |
| [skills/tact-aim-add-buff](skills/tact-aim-add-buff/SKILL.md) | バフ/デバフ: 効果1〜14、合成3型、Put buff 経路、連鎖 |
| [skills/tact-aim-add-character](skills/tact-aim-add-character/SKILL.md) | キャラ: レコード追加、ツリー連結、スキル解決、バナー、神話スキン |
| [skills/tact-aim-extend-pen-all](skills/tact-aim-extend-pen-all/SKILL.md) | Pen_All 拡張: フック型カタログ9型、状態の置き場所、制約の実測 |
| [skills/tact-aim-add-concept](skills/tact-aim-add-concept/SKILL.md) | 新概念・新システム: クラウド信頼境界、スーパー、スキン段階、NPC/モード |
| [skills/tact-aim-svg-costumes](skills/tact-aim-svg-costumes/SKILL.md) | SVG の作り方: 顔の向き、原作パレット、同一キャンバス/回転中心、プレビュー |
| [skills/tact-aim-sb3-round-trip](skills/tact-aim-sb3-round-trip/SKILL.md) | sb3 往復検証: 構造検証0件、ダイジェスト再基準化、IRエラーと ID 空間衝突の切り分け |
| [scripts/](scripts/README.md) | 静的検証器4種（check-records / check-names / check-bullet-program / check-costumes）+ fixture 自己テスト |
| [checklists/add-content-checklist.md](checklists/add-content-checklist.md) | push 前の一覧確認（コマンド付き） |

## 使い方

各スキルは `SKILL.md`（YAML frontmatter の `name` / `description` ＋本文）と
`skill.yaml` の組です。使っているエージェントのスキル置き場へフォルダごと
コピーして使ってください。親スキルの references/ と scripts/ は相対参照される
ため、スキル集全体を一緒に置くのが前提です。

```
cp -r skills/tact-aim-* <your-skills-dir>/
```

## 大原則（全スキル共通）

1. **実測してから触る。** ただし再実測の前に TACT-AIM-BOT の構造化データ
   （全51リストの意味スキーマ）を引く。食い違ったら実物を正にする。
2. **順番は データ → ロジックフック → コスチューム → テスト → sb3 再生成 → push。**
3. **仕様の数値・デザイン判断は作者（人間）が決める。** 未指定は仮置きとして
   実装し、報告で「仮置き」と明示する。
4. **検証はコマンドで落とす。** データ整合は scripts/ の検証器、sb3 は
   構造検証0件と往復 PASS、検証全体は tact CLI の verify/build に寄せる。
5. **蒸留版（原作の純粋コピー）には MOD の追加を入れない。**
6. **クラウド申告は信用しない。** 新規の同期・判定は受信側クランプと整合チェックを既定にする。

## ライセンス

CC BY-SA 2.0（[LICENSE](LICENSE)）。原作「TACT-AIM 16.8」も同ライセンスです。
改変物を配布する場合は原作者クレジットの表示と同ライセンスでの継承が必要です。
詳細は [NOTICE.md](NOTICE.md) を参照してください。
