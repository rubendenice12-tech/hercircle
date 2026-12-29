// Lance l'API en local sur http://localhost:3001 (Vite redirige /api vers ce port).
import { createApp } from './app.js';

const port = Number(process.env.API_PORT) || 3001;
createApp().listen(port, () => {
  console.log(`API hercircle prête sur http://localhost:${port}/api/health`);
});
