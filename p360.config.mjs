export default { plugins: [ (await import('./node_modules/@vitejs/plugin-react/dist/index.js')).default({ jsxRuntime: 'automatic' }), ], };
