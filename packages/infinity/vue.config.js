process.env.VUE_APP_VERSION = require('./package.json').version;

module.exports = {
  publicPath: './',
  devServer: {
    proxy: {
      '/server': {
        target: 'http://app.shopworx.io/server',
        // target: 'http://192.168.1.131/server',
        changeOrigin: true,
        pathRewrite: {
          '^/server': '',
        },
      },
      '/assets': {
        target: 'http://app.shopworx.io/assets',
        // target: 'http://192.168.1.131/assets',
        changeOrigin: true,
        pathRewrite: {
          '^/assets': '',
        },
      },
      '/api': {
        target: 'https://app.shopworx.io/api',
        // target: 'http://192.168.1.131/api',
        changeOrigin: true,
        pathRewrite: {
          '^/api': '',
        },
      },
      '/sse': {
        target: 'http://app.shopworx.io/sse',
        //  target: 'http://192.168.1.131/sse',
        changeOrigin: true,
        pathRewrite: {
          '^/sse': '',
        },
      },
      '/executereport': {
        target: 'http://app.shopworx.io/executereport',
        // target: 'http://192.168.1.131/executereport',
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
