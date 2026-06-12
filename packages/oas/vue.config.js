process.env.VUE_APP_VERSION = require('./package.json').version;

module.exports = {
  publicPath: './',
  devServer: {
    proxy: {
      '/server': {
        target: 'http://app.shopworx.io/server',
        changeOrigin: true,
        pathRewrite: {
          '^/server': '',
        },
      },
      '/assets': {
        target: 'http://app.shopworx.io/assets',
        changeOrigin: true,
        pathRewrite: {
          '^/assets': '',
        },
      },
      '/sse': {
        target: 'http://app.shopworx.io/sse',
        changeOrigin: true,
        pathRewrite: {
          '^/sse': '',
        },
      },
      '/sappush': {
        target: 'http://app.shopworx.io/sappush',
        changeOrigin: true,
        pathRewrite: {
          '^/sappush': '',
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
    name: 'ShopWorx OAS',
    themeColor: '#354493',
    msTileColor: '#354493',
    manifestOptions: {
      background_color: '#354493',
    },
    appleMobileWebAppCapable: 'yes',
    appleMobileWebAppStatusBarStyle: 'black',
  },
};
