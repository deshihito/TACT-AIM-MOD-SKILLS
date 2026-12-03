---
name: tact-aim-add-character
description: TACT-AIM 系 MOD へ新しいキャラクターを追加するときに使う。Character_2 / Character_tree のレコード追加、ツリー連結（親の進捗1/10で到達可能）、スキル解決経路と10回使用無効化、特殊能力フックの実例、banner まで。形式の正は tact-aim-add-content の references/records.md、SVG は tact-aim-svg-costumes を併用する。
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
     **親の進捗が上限の1/10超で子が到達可能**（満タン不要、ui.ts:1926,1989）。
     自ノードの解放済み判定は進捗==上限。
   - 座標は親の近くで既存ノードと重ならない空き（間隔はおおよそ100〜120刻み）。
   - 解放種別は評価できる既存文字列を再利用する（語彙11種は records.md）。
     新種別は作者の判断事項。
3. スキルは Skill_2 を**名前引き**で解決する（経路は records.md の Skill_2 節）。
   既存スキルの再利用なら追加作業は無い。新スキルは Skill_2 追加＋実装が必要で、
   作者の判断事項。**10回使用で発動無効化**（Skill_counter）も仕様に含める。
   - スーパー（SUPER_EFFECTS）は distilled に存在しない MOD 側の仕組み。
     対象 repo の実装を直接確認すること（このスキルでは根拠にしない）。

## 3. 起動時の書込（16.9 の実測。旧「決め打ち位置」規則は失効）

- 旧版にあった「作者専用枠を tree の決め打ち位置（231/241）へ書く」処理は
  **16.9 で削除済み**（world.ts:520-521 が明言）。位置衝突の確認は不要になった。
- 現行の起動時書込は2つだけ:
  1. Set_val が全レコードの進捗を0へリセット（world.ts:445-452、
     位置6から+10刻みのループ）
  2. username が uk-400 / kz-104 かつ "u" キー条件での全解放
     （state.ts:333-341）
- failure mode は別の所にある: レコード長がずれると進捗リセットのループが
  全レコードへ波及してずれる。check-records の長さ検査で落とす。

## 4. 特殊能力のフック

- distilled の実例では、キャラ固有フックは**ダメージ決済の中ではなく外側に
  散在**する（決済自体にキャラ名分岐は無い）。「決済直前で Character_name を
  見て係数を差し替えるのが既存の流儀」という旧記述は distilled では裏が
  取れない。
- 実例の置き場所: 被弾側の反撃（Spiky Gobo の棘）、攻撃者側のデバフ抽選
  （Bio Tera / Snowman）、再生・回復の個別補正（Shield Pico / Sacred Tera）、
  移動・ギミック系（Ninja Giga / Combat Nano / Cat Bot / Cyborg Pico /
  Golden Bot / Military Pico の茂み半径+75）、作者・協力者の専用ペット
  （Tutorial_Others.ts:618-624）。
- 新しい常時発動系は、上のどの位置に相乗りするか（被弾側/攻撃者側/再生/
  移動）を先に決める。フック型の一般形は tact-aim-extend-pen-all。
- 床仕様（constraints.md）: 弾は最低1、爆発は床なし。「100%軽減」でも弾は1ずつ
  通ることを仕様として報告に書く。

## 5. コスチューム

- body / body+ / hand / banner（神話 ++ は MOD repo 側の段階。§6）。
  作り方は tact-aim-svg-costumes、登録規則は naming-and-costumes.md。
- 既存キャラの流用・変形は対象 MOD repo の生成スクリプト
  （`tools/make_new_costumes.py` 等、repo 固有）に処理を足す。
  登録位置は流用元キャラの同種コスチュームの直後が既存の並び。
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

## 6. 神話スキン（MOD repo 側の仕組み）

- 生成スクリプト（`tools/make_mythic_skins.py` の CHARS / CHAR_SPECS /
  CHAR_EXTRAS）は対象 MOD repo 固有の道具で、distilled には無い。
  使う場合は対象 repo の実物を確認してからにする。
- 描き下ろしの流儀は tact-aim-svg-costumes: 金色統一ではなく1体ずつ個別コンセプト。

## 7. テスト

- 静的検証: `check-records` / `check-costumes --require "<名前> banner"` 等。
- 挙動テスト: `tests/pen-newcontent.test.mjs` の型で、レコード内容・ツリー連結・
  フックの発火を検証し、`package.json` の test チェーンへ組み込む。
- その後のゲートは親スキルに従う。
