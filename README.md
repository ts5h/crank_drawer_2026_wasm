# crank_drawer_wasm

React が `canvas` をマウントし、描画とアニメーションを Rust/WebAssembly 側で行う最小構成です。フロントエンドは `Vite + React 19 + React Compiler` 構成で、パッケージマネージャーは `pnpm` を前提にしています。

この crate は **Wasm 専用構成** です。Rust 側のエントリポイントは `src/lib.rs` のみで、`src/main.rs` は持ちません。

## 構成

- `src/lib.rs`: Wasm 側の `canvas` 描画ロジック
- `frontend/`: React + Vite フロントエンド
- `frontend/src/App.tsx`: `canvas` を作成し、Wasm の `start(canvas)` を呼ぶだけのホスト UI
- `Cargo.toml`: `autobins = false` を有効化し、バイナリ crate を自動生成しない設定

## 前提

以下は、このワークスペースで確認できています。

- Rust / Cargo
- `wasm32-unknown-unknown` target
- `wasm-pack`
- `pnpm`

## 開発開始

```bash
cd frontend
pnpm install
pnpm run dev
```

初回の `pnpm run dev` では、先に `wasm-pack build .. --target web --out-dir frontend/src/wasm/pkg` が実行され、React 側から読み込む Wasm バンドルが生成されます。

その後は `frontend/scripts/watch-wasm.mjs` が `../src/**/*.rs` と `../Cargo.toml` を監視し、Rust 側の変更が入るたびに Wasm を再生成します。Vite 側はその生成物の更新を拾って再読み込みします。

## 本番ビルド

```bash
cd frontend
pnpm run build
```

## Rust 側の要点

- `wasm-bindgen` で `start(canvas: HtmlCanvasElement)` を公開
- `web-sys` で `CanvasRenderingContext2D` を直接操作
- `requestAnimationFrame` のループも Rust 側で管理
- React アンマウント時は `CanvasApp.stop()` で描画ループを解除
- React 側は `@vitejs/plugin-react` の `reactCompilerPreset()` と `@rolldown/plugin-babel` で React Compiler を有効化

## 次にやると良いこと

- `wheel` や `pointer` のイベントも Rust 側へ渡す
- `ResizeObserver` を React か Wasm 側に追加する
- 2D から WebGL / WebGPU に差し替える
- Rust 側の watch 範囲を必要に応じて `build.rs` や追加 crate まで広げる

