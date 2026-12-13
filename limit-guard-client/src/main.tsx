import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// After a new deploy, an open tab may try to load a hashed chunk that no
// longer exists ("Failed to fetch dynamically imported module"). Vite emits
// `vite:preloadError` in that case; reload once (debounced) to fetch the new
// index.html instead of showing a hard error.
window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  const key = "chunk-reload-at";
  const last = Number(sessionStorage.getItem(key) ?? 0);
  if (Date.now() - last > 10000) {
    sessionStorage.setItem(key, String(Date.now()));
    window.location.reload();
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
