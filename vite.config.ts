/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

// base: './' で相対パスにし、GitHub Pages のサブパス配信でも動くようにする
export default defineConfig({
  base: './',
  plugins: [preact()],
  test: {
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
});
