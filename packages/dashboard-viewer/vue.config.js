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
      '/sse': {
        target: 'http://app.shopworx.io/sse',
        // target: 'http://192.168.1.131/sse',
        changeOrigin: true,
        pathRewrite: {
          '^/sse': '',
        },
      },
      '/notification': {
        target: 'http://app.shopworx.io/notification',
        // target: 'http://192.168.1.131/notification',
        changeOrigin: true,
        pathRewrite: {
          '^/notification': '',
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
};
