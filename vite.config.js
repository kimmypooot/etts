import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import { bunny } from 'laravel-vite-plugin/fonts';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.js'],
            refresh: true,
            fonts: [
                bunny('Poppins', {
                    weights: [400, 500, 600],
                }),
            ],
        }),
        tailwindcss(),
        vue(),
    ],
    resolve: {
        // The shared UI kit (@cscro8/ui, linked from ../csc-ui) carries no Vue of its own.
        dedupe: ['vue', '@inertiajs/vue3'],
    },
    server: {
        host: 'localhost',
        fs: {
            allow: ['.', '../csc-ui'],
        },
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
