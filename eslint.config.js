// @ts-check
const { createTailormapEslintConfig } = require('@tailormap-viewer/setup/eslint.config.factory');

module.exports = createTailormapEslintConfig({
  rootDir: __dirname,
  ignores: [
    'projects/app/src/environments/environment*.ts',
  ],
  projects: [
    { dir: 'projects/app', tsconfigs: ['tsconfig.app.json', 'tsconfig.spec.json'] },
  ],
});
