import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';
import { generateEmceePlugin } from './dev/generate-emcee-plugin.mjs';
import { generateVersePlugin } from './dev/generate-verse-plugin.mjs';

export default defineConfig(({ mode }) => {
  // Not VITE_-prefixed, so these stay on this machine: only the dev-server
  // plugin below gets them, never the browser bundle.
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      tsconfigPaths(),
      generateEmceePlugin(),
      generateVersePlugin({
        whisperCliPath: env.WHISPER_CLI_PATH,
        whisperModelPath: env.WHISPER_MODEL_PATH,
        whisperLanguage: env.WHISPER_LANGUAGE,
        whisperThreads: env.WHISPER_THREADS,
        whisperMaxLen: env.WHISPER_MAX_LEN,
        ytDlpPath: env.YT_DLP_PATH,
        ffmpegPath: env.FFMPEG_PATH,
        youtubeCookiesFile: env.YOUTUBE_COOKIES_FILE,
      }),
    ],
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './vitest.setup.mjs',
    },
  };
});
