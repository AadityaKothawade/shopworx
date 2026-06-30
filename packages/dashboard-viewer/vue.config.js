process.env.VUE_APP_VERSION = require('./package.json').version;

module.exports = {
  publicPath: './',
  parallel: false,
  devServer: {
    proxy: {
      '/server': {
        // target: 'http://192.168.1.20/server',
        target: 'http://192.168.1.131/server',

        changeOrigin: true,
        pathRewrite: {
          '^/server': '',
        },
      },
      '/assets': {
        // target: 'http://192.168.1.20/assets',
        target: 'http://192.168.1.131/assets',
        changeOrigin: true,
        pathRewrite: {
          '^/assets': '',
        },
      },
      '/sse': {
        // target: 'http://192.168.1.20/sse',
        target: 'http://192.168.1.131/sse',
        changeOrigin: true,
        pathRewrite: {
          '^/sse': '',
        },
      },
      '/notification': {
        // target: 'http://192.168.1.20/notification',
        target: 'http://192.168.1.131/notification',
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
