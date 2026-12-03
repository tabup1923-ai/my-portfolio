# SCSS（Sass）移行ガイド

`style.css` への直書きをやめ、FLOCSSのレイヤーごとに `.scss` ファイルへ振り分けていくための手順書です。
ヘッダーとKV（セクション1）は移行済みなので、同じやり方で残りを進めてください。

---

## 1. 現在の状態

### ファイル構成

```text
style/
├── style.scss              ← 読み込み順を書くだけのファイル（ここにスタイルは書かない）
├── style.css               ← 【自動生成】手で編集しないこと
├── foundation/
│   └── _reset.scss         ← リセットCSS（触らない）
├── layout/
│   └── _layout.scss        ← l-  .l-main / .l-header ✅移行済み
├── object/
│   ├── _component.scss     ← c-  .c-section-title / .c-btn ✅移行済み
│   ├── _project.scss       ← p-  .p-header / .p-kv ✅移行済み
│   └── _utility.scss       ← u-  （最初から用意されている）
└── _legacy.scss            ← 🚧 未移行CSSの一時置き場。ここを空にするのがゴール
```

### 読み込み順（`style.scss`）

```scss
@use "foundation/reset";
@use "layout/layout";
@use "object/component";
@use "object/project";
@use "object/utility";
@use "legacy";          // ← 移行が終わったら、この行と _legacy.scss を削除する
```

この順番がCSSの記述順（＝後に書いたものが勝つ）になります。`legacy` を最後に置いているのは、移行前と同じ見た目を保つためです。

### 進捗

| | セクション | 状態 |
| :--- | :--- | :--- |
| 1 | Header / KV | ✅ 移行済み |
| 2 | Top Products | 🚧 `_legacy.scss` |
| 3 | Promo Banner | 🚧 `_legacy.scss` |
| 4 | Explore More | 🚧 `_legacy.scss` |
| 5 | About Banner | 🚧 `_legacy.scss` |
| 6 | Featured Treats | 🚧 `_legacy.scss` |
| 7 | Footer | 🚧 `_legacy.scss` |

---

## 2. 考え方：どのレイヤーに置くか

### 判断フロー

```text
そのスタイルは…

┌ ページの大枠（ヘッダー・フッター・メイン・サイドバー）の
│  「位置」や「大きさ」の話？
│      └─ YES → Layout      _layout.scss      .l-○○
│
├ 他のページ・他のセクションでも同じ見た目で使い回せる部品？
│  （ボタン、カード、見出し、アイコンなど）
│      └─ YES → Component   _component.scss   .c-○○
│
├ このセクション専用のまとまり？
│  （KV、商品一覧、フッターの中身など）
│      └─ YES → Project     _project.scss     .p-○○
│
└ 余白や文字寄せだけの微調整？
       └─ YES → Utility     _utility.scss     .u-○○
```

### 役割分担の原則（ここが一番大事）

同じ要素に `c-` と `p-` を併記するとき、**どちらに何を書くか**を固定しておくと破綻しません。

| レイヤー | 書くもの | 具体的なプロパティ |
| :--- | :--- | :--- |
| `l-` | ページ上の配置・骨格 | `position`, `top`, `left`, `z-index`, `width` |
| `c-` | **中身の見た目**・内部レイアウト | `display`, `gap`, `align-items`, 色, `font-size`, `border-radius` |
| `p-` | **外側の配置**だけ | `margin`, `width`, `align-self`, `grid-area` |

**`p-` で色やフォントサイズを上書きし始めたら危険信号**です。場所ごとに部品が別物になり、`c-`（使い回せる部品）の意味が消えます。

### 移行済みの実例：ヘッダー

元は `.l-header.p-header` という複合セレクタ1つでしたが、役割で2つに分けました。

```scss
// _layout.scss …「ページのどこに、どう置くか」だけ
.l-header {
    width: 100%;
    position: fixed;
    top: 0;
    left: 0;
    z-index: 1000;
}
```

```scss
// _project.scss … 中身の並び方・内側の余白
.p-header {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding: 20px 80px;
}
```

HTMLは両方を併記します。

```html
<header class="l-header p-header">
```

### マルチクラス（`c-` ＋ `p-`）の使い方

部品を置く場所ごとの差分は、`p-` 側で調整します。

```html
<a href="#" class="c-btn p-kv__btn">Shop now</a>
```

```scss
// _component.scss … 全部のボタン共通の見た目
.c-btn {
    display: inline-block;
    background-color: #933C24;
    color: #ffffff;
    font-weight: bold;
    border: none;
    border-radius: 4px;
    cursor: pointer;
}
```

```scss
// _project.scss … KVでの大きさ・配置だけ
.p-kv {
    &__btn {
        font-size: 24px;
        padding: 20px 30px;
        align-self: flex-start;
    }
}
```

### `p-` の中に `c-` を入れるのはOK（むしろ正道）

FLOCSSが想定している基本形です。**禁止なのは逆**で、`c-` の中に `p-` のスタイルを書くと、部品が特定のページに依存してしまい使い回せなくなります。

### やってはいけない3パターン

#### ❌ 1. Blockのない Element

```html
<!-- c-news-card という Block がどこにもないのに、その Element だけがある -->
<div class="p-footer__news-item">
    <img class="c-news-card__img">
```

`c-○○__△△` は「`c-○○` の一部」という宣言なので、`c-○○` が自分自身か祖先に必要です。
解決策は、囲みの要素にマルチクラスで Block を持たせること。

```html
<div class="c-news-card p-footer__news-item">
    <img class="c-news-card__img">
```

#### ❌ 2. Block と Element で接頭辞が違う

```html
<div class="p-news-card">              <!-- Block は p- -->
    <div class="c-news-card__body">    <!-- Element は c- → 別の部品を指している -->
```

Block と Element は必ず同じ接頭辞・同じ名前で揃えます。

#### ❌ 3. `c-` が外側の余白を持つ

```scss
.c-news-card {
    display: flex;
    margin-bottom: 15px;   // ❌ 別の場所で使うと必ず打ち消す作業が発生する
}
```

外側の余白は置く場所の都合なので `p-` 側へ。

```scss
.c-news-card { display: flex; }
.p-footer__news-item { margin-bottom: 15px; }
```

---

## 3. 書き方：SCSSの記法

### `&__` でBEMのBlock名を省略できる

```scss
.p-header {
    display: flex;

    &__menu {           // → .p-header__menu
        display: flex;
        gap: 20px;
    }

    &__link {           // → .p-header__link
        color: #ffffff;

        &:hover {       // → .p-header__link:hover
            color: #dfbc99;
        }
    }
}
```

Modifier も同じです。

```scss
.c-btn {
    border-radius: 4px;

    &--small {          // → .c-btn--small
        font-size: 16px;
    }
}
```

### コメントは `//` と `/* */` を使い分ける

| 書き方 | コンパイル後のCSS | 用途 |
| :--- | :--- | :--- |
| `// コメント` | **出力されない** | 自分用のメモ、記法の説明 |
| `/* コメント */` | 出力される | セクションの区切りなど、CSSにも残したいもの |

> ⚠️ **ネストの中で `/* */` を使うと空のルールが生成されます。**
> 下の例は `.p-kv { /* コメント */ }` という中身のないルールを吐き出します。
>
> ```scss
> .p-kv {
>     width: 100%;
>
>     /* ← これはNG */
>     &__btn { font-size: 24px; }
> }
> ```
>
> ブロックの中のメモは `//` を使ってください。

### 入れ子は深くしない

`&__` の入れ子は**2階層まで**。3階層以上は `.block__element__element` のような孫つなぎを生みやすく、BEM違反になります。

```scss
// ❌ 孫つなぎになる
.p-footer {
    &__news {
        &__title { }    // → .p-footer__news__title
    }
}
```

### `url()` のパスはコンパイル後を基準にする

`url()` は **CSSファイルの場所**を基準に解決されます。出力先が `style/style.css` なので、`style/` から見たパスを書きます。

```scss
.p-kv {
    background-image: url("../image/niku.jpg");   // ✅ 1つ上に戻って image/
}
```

### リセットCSSで効いているものは書かない

`_reset.scss` が `*` と各タグに適用しているので、以下は書く必要がありません（ヘッダー・KVの移行時に削除した分です）。

| 書かなくてよい宣言 | リセット側の該当箇所 |
| :--- | :--- |
| `box-sizing: border-box` | `*, *::before, *::after` |
| `margin: 0` / `padding: 0` | `*, *::before, *::after` |
| `list-style: none` | `ul, ol, li` |
| `text-decoration: none` | `a` |
| `display: block`（画像） | `img, picture, video, canvas, svg` |

---

## 4. 移行手順（1セクションあたりの作業）

### Step 1. `_legacy.scss` から対象セクションを切り取る

セクション区切りコメント（`/* === 2. Top Products === */`）単位で、まるごと切り取ります。

### Step 2. セレクタをレイヤーごとに仕分ける

接頭辞がそのまま行き先になります。

- `.l-` → `_layout.scss`
- `.c-` → `_component.scss`
- `.p-` → `_project.scss`

### Step 3. `&__` 記法に書き換える

Block名の重複を削り、入れ子で構造を表現します。

```scss
// Before（_legacy.scss）
.p-products { padding: 60px 40px; }
.p-products__grid { display: grid; gap: 30px; }

// After（_project.scss）
.p-products {
    padding: 60px 40px;

    &__grid {
        display: grid;
        gap: 30px;
    }
}
```

### Step 4. 不要な宣言を落とす

リセットCSSと重複しているもの、`!important`、使われていないセレクタを削除します。

### Step 5. コンパイルする

VSCodeのLive Sass Compilerで `style/style.scss` を保存すれば `style/style.css` が再生成されます。

### Step 6. ブラウザで見た目が変わっていないか確認する

**移行はリファクタリングなので、見た目は1pxも変わらないのが正解です。** 崩れたら原因は次のどれかです。

| 症状 | 原因 |
| :--- | :--- |
| スタイルが効かない | クラス名のタイプミス、`&__` の綴り間違い |
| 一部だけ効かない | 読み込み順の問題（`legacy` 側の同名セレクタが後から勝っている） |
| 余白がずれた | リセットと重複と判断して消した宣言が、実は必要だった |

---

## 5. 残りの移行計画（セクション別）

### セクション2：Top Products

| セレクタ | 行き先 |
| :--- | :--- |
| `.p-products` / `.p-products__grid` | `_project.scss` |
| `.c-product-card` とその Element 6個 | `_component.scss` |

`.c-product-card__add-btn` は `margin-top: auto` などの配置用プロパティだけなので、Component に置くか Project に置くか迷うところです。カード内部での配置なので `_component.scss` が妥当です。

### セクション3：Promo Banner

| セレクタ | 行き先 |
| :--- | :--- |
| `.p-promo-banner` とその Element 全部 | `_project.scss` |

`.p-promo-banner__card::after` のような疑似要素は `&::after` と書けます。
`.p-promo-banner__btn` は `.c-btn` との併記なので、**配置と大きさだけ**を残してください。

### セクション4：Explore More

| セレクタ | 行き先 |
| :--- | :--- |
| `.p-explore` とその Element | `_project.scss` |
| `.p-explore-card` | `_project.scss` |

> 🔧 **ここで直したい点**: `.p-explore-card`（Block）の中身が `.p-explore__img`（`p-explore` のElement）になっていて、親子関係がねじれています。
> カードを独立した部品にするなら `.p-explore-card__img`、`p-explore` の一部でよいなら `.p-explore__card` に揃えてください。

`.p-explore__link.is-active` は状態クラスなので、`&.is-active` と書けばそのまま再現できます。

### セクション5：About Banner

| セレクタ | 行き先 |
| :--- | :--- |
| `.p-about-banner` とその Element 全部 | `_project.scss` |

セクション3とほぼ同じ構造です。`__card` `__img` `__text` `__heading` `__desc` `__btn` と並びが共通なので、**共通部分を `c-banner` として切り出す**のも選択肢です（任意）。

### セクション6：Featured Treats

| セレクタ | 行き先 |
| :--- | :--- |
| `.p-treats` / `.p-treats__grid` | `_project.scss` |
| `.c-treat-card` とその Element 4個 | `_component.scss` |

### セクション7：Footer（最後にやるのがおすすめ）

| セレクタ | 行き先 |
| :--- | :--- |
| `.l-footer.p-footer` | `_project.scss`（下記参照） |
| `.p-footer__*`（20個以上） | `_project.scss` |
| ニュースカード関連 | `_component.scss` |

`.l-footer.p-footer` はヘッダーと同じ要領で分けたいところですが、**現状の6宣言はすべて見た目寄り**（背景色・文字色・内側余白）で、Layoutに置くべきものがありません。全部 `.p-footer` に寄せて、`.l-footer` のルールは作らなくて構いません（HTML側のクラスは、将来フッターの位置指定が必要になったときの受け皿として残してOK）。

```scss
// _project.scss
.p-footer {
    background-color: #121212;
    color: #ffffff;
    padding: 60px 20px 30px;
    position: relative;

    &::before {
        // 背景を暗くするオーバーレイ
    }
}
```

なお `background-size: cover` と `background-position: center` が残っていますが、**`background-image` が指定されていないので何も効いていません**（以前フッターに敷いていた画像を削除した名残）。移行時に削除してください。

> 🔧 **ここで直したい点（3つ）**
>
> 1. **ニュースカードの命名が混在している**
>    1件目が `.p-footer__news-item` ＋ `.c-footer__news-img` / `__info` / `__date` / `__title`、
>    2件目が `.p-news-card` ＋ `.c-news-card__body` / `__date` という状態です。
>    `c-footer` という Block は存在しないので、`.c-footer__news-*` は**親のないElement**になっています。
>    2件とも下の形に統一してください。
>
>    ```html
>    <div class="c-news-card p-footer__news-item">
>        <img src="..." alt="記事のサムネイル" class="c-news-card__img">
>        <div class="c-news-card__body">
>            <p class="c-news-card__date">June 14, 2024</p>
>            <p class="c-news-card__title">Puff pastry bliss.</p>
>        </div>
>    </div>
>    ```
>
> 2. **使われていないCSSが残っている**
>    `.c-news-card__title` はHTMLで未使用、`.c-news-card__img:first-child:not([src])` は削除済みの画像用の応急処置です。どちらも不要です。
>
> 3. **`.c-footer__news-info` はCSS未定義**
>    HTMLにしか存在しないクラスです。統一後は `.c-news-card__body` に置き換わります。

### 仕上げ

```text
□ _legacy.scss が空になったことを確認
□ style.scss から @use "legacy"; を削除
□ _legacy.scss を削除
□ コンパイルして全セクションの見た目を確認
```

---

## 6. 移行と並行してやりたいこと（任意）

### レスポンシブ対応

現状 `@media` が **0件**で、`grid-template-columns: repeat(3, 1fr)` や `font-size: 74px` が固定です。スマホで横スクロールが出ます。

SCSSならネストの中に書けるので、**セクションを移行するタイミングで一緒に入れる**のが効率的です。

```scss
.p-products {
    padding: 60px 40px;

    &__grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 30px;

        @media screen and (max-width: 768px) {
            grid-template-columns: 1fr;
        }
    }
}
```

### 色・フォントの変数化

同じ値が何度も出てきます。`foundation/_variables.scss` を作って共通化できます。

| 値 | 使われている箇所 |
| :--- | :--- |
| `#933C24` | ボタンの背景 |
| `#dfbc99` | アクセント文字色（KVサブタイトル、リンクhover、日付） |
| `#121212` | カード・フッターの背景 |
| `"Playfair Display", ...` | 見出しのセリフ体 |

```scss
// foundation/_variables.scss
$color-primary: #933C24;
$color-accent:  #dfbc99;
$color-dark:    #121212;
$font-serif:    "Playfair Display", "Times New Roman", "Yu Mincho", serif;
```

使う側では `@use` で読み込みます。

```scss
@use "../foundation/variables" as v;

.c-btn {
    background-color: v.$color-primary;
}
```

---

## 7. 禁止事項

| | 内容 | 理由 |
| :--- | :--- | :--- |
| ❌ | `style/style.css` を直接編集する | 自動生成ファイル。コンパイルすると消える |
| ❌ | `_legacy.scss` に新しいスタイルを追記する | 移行前の退避場所。増やすと終わらない |
| ❌ | `style.scss` にスタイルを書く | 読み込み順を管理するだけのファイル |
| ❌ | `_reset.scss` を編集する | カリキュラム指定で変更不可 |
| ❌ | `!important` で解決する | 効かない原因（詳細度・記述順）を探す |
