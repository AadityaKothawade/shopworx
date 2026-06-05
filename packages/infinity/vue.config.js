process.env.VUE_APP_VERSION = require('./package.json').version;

module.exports = {
  publicPath: './',
  parallel: false,
  chainWebpack: (config) => {
    const eslintRule = config.module.rule('eslint');
    eslintRule.exclude
      .add(/packages[\\/]assets[\\/]/)
      .add(/packages[\\/]dashboard-viewer[\\/]/)
      .add(/packages[\\/]dashboards[\\/]/)
      .add(/packages[\\/]infinity-modules[\\/]/)
      .add(/packages[\\/]services[\\/]/)
      .add(/packages[\\/]ui-components[\\/]/);
  },
  devServer: {
    proxy: {
      '/server': {
        // target: 'http://192.168.1.20/server',
        target: 'http://app.shopworx.io/server',
        changeOrigin: true,
        pathRewrite: {
          '^/server': '',
        },
      },
      '/assets': {
        // target: 'http://192.168.1.20/assets',
        target: 'http://app.shopworx.io/assets',
        changeOrigin: true,
        pathRewrite: {
          '^/assets': '',
        },
      },
      '/api': {
        // target: 'https://192.168.1.20/api',
        target: 'https://app.shopworx.io/api',
        changeOrigin: true,
        pathRewrite: {
          '^/api': '',
        },
      },
      '/sse': {
        // target: 'http://192.168.1.20/sse',
        target: 'http://app.shopworx.io/sse',
        changeOrigin: true,
        pathRewrite: {
          '^/sse': '',
        },
      },
      '/executereport': {
        // target: 'http://192.168.1.20/executereport',
        target: 'http://app.shopworx.io/executereport',
        changeOrigin: true,
        pathRewrite: {
          '^/executereport': '',
        },
      },
    },
  },
  pluginOptions: {
    i18n: {
      locale: 'en',
      fallbackLocale: 'en',
      localeDir: 'locales',
      enableInSFC: false,
    },
  },
  pwa: {
    name: 'ShopWorx Infinity',
    themeColor: '#354493',
    msTileColor: '#354493',
    manifestOptions: {
      background_color: '#354493',
    },
    appleMobileWebAppCapable: 'yes',
    appleMobileWebAppStatusBarStyle: 'black',
  },
};
