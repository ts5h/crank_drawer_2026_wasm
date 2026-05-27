import { useEffect, useRef, useState, type MouseEvent } from "react";
import init, { start, type CanvasApp } from "@/wasm/pkg/crank_drawer_wasm";

function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const appRef = useRef<CanvasApp | null>(null);
  const [status, setStatus] = useState("Rust/Wasm を初期化しています...");

  useEffect(() => {
    let disposed = false;
    let app: CanvasApp | null = null;

    const boot = async () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }

      try {
        await init();

        if (disposed) {
          return;
        }

        app = start(canvas);
        appRef.current = app;
        setStatus("Canvas は Wasm 側で描画中です。");
      } catch (error) {
        console.error(error);
        if (!disposed) {
          setStatus("Wasm の初期化に失敗しました。コンソールを確認してください。");
        }
      }
    };

    void boot();

    return () => {
      disposed = true;
      appRef.current = null;
      app?.stop();
    };
  }, []);

  const handleCanvasClick = (event: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const app = appRef.current;

    if (!canvas || !app) {
      return;
    }

    const bounds = canvas.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;

    try {
      app.handle_click(x, y);
      setStatus(`クリックを Rust 側へ渡しました: (${Math.round(x)}, ${Math.round(y)})`);
    } catch (error) {
      console.error(error);
      setStatus("クリックの Wasm 転送に失敗しました。コンソールを確認してください。");
    }
  };

  return (
    <main className="app-shell">
      <section className="hero-card">
        <div className="copy-block">
          <p className="eyebrow">React + Rust/Wasm</p>
          <h1>Canvas の描画を Wasm に寄せた雛形</h1>
          <p className="description">
            React は UI と canvas マウントだけを担当し、描画・アニメーション・requestAnimationFrame の管理は
            Rust/WebAssembly 側で行います。
          </p>
          <ul className="feature-list">
            <li>Rust の `web-sys` で `CanvasRenderingContext2D` を操作</li>
            <li>React 側は `start(canvas)` の呼び出しだけ</li>
            <li>アンマウント時は `stop()` で animation loop を解除</li>
          </ul>
          <p className="status-pill">{status}</p>
        </div>

        <div className="canvas-frame">
          <canvas ref={canvasRef} className="wasm-canvas" onClick={handleCanvasClick} />
        </div>
      </section>
    </main>
  );
}

export default App;

