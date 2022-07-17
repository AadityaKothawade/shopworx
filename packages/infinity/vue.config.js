process.env.VUE_APP_VERSION = require('./package.json').version;

module.exports = {
  publicPath: './',
  devServer: {
    proxy: {
      '/server': {
        target: 'http://qa.shopworx.io/server',
        changeOrigin: true,
        pathRewrite: {
          '^/server': '',
        },
      },
      '/assets': {
        target: 'http://qa.shopworx.io/assets',
        changeOrigin: true,
        pathRewrite: {
          '^/assets': '',
        },
      },
      '/api': {
        target: 'https://sandbox-api-idap.infinite-uptime.com/api',
        changeOrigin: true,
        pathRewrite: {
          '^/api': '',
        },
      },
      '/sse': {
        target: 'http://qa.shopworx.io/sse',
        changeOrigin: true,
        pathRewrite: {
          '^/sse': '',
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
