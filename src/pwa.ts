// PWA（ホーム画面への追加とオフライン動作）。本体は public/sw.js。

/** 本番ビルドのときだけ Service Worker を登録する。失敗しても何もしない */
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const register = async () => {
    try {
      await navigator.serviceWorker.register(new URL('./sw.js', document.baseURI));
      const { active } = await navigator.serviceWorker.ready;
      // SW が動き出す前に読み込んだファイルもキャッシュしてもらう
      const urls = performance
        .getEntriesByType('resource')
        .map((e) => e.name)
        .filter((name) => name.startsWith(location.origin + '/'));
      active?.postMessage({ type: 'cache-urls', urls });
    } catch {
      // 登録できなくてもゲームは遊べる
    }
  };
  if (document.readyState === 'complete') void register();
  else window.addEventListener('load', () => void register(), { once: true });
}
