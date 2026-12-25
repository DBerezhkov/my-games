import { defineConfig } from 'vite'
import { html } from './src/games.ts'
// страница выбора лежит в корне dist, рядом с папками игр: чужое не стираем
export default defineConfig({ build: { outDir: '../dist', emptyOutDir: false }, server: { port: 8089 }, plugins: [{ name: 'games', transformIndexHtml: { order: 'pre', handler: s => s.replace('<!--games-->', html()) } }] })
