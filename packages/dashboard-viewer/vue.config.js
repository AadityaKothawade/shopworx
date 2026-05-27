process.env.VUE_APP_VERSION = require('./package.json').version;

module.exports = {
  publicPath: './',
  devServer: {
    proxy: {
      '/server': {
        // target: 'http://20.193.133.243/server',
        target: 'http://192.168.1.130/server',
        changeOrigin: true,
        pathRewrite: {
          '^/server': '',
        },
      },
      '/assets': {
        target: 'http://192.168.1.130/assets',
        changeOrigin: true,
        pathRewrite: {
          '^/assets': '',
        },
      },
      '/sse': {
        target: 'http://192.168.1.130/sse',
        changeOrigin: true,
        pathRewrite: {
          '^/sse': '',
        },
      },
      '/notification': {
        target: 'http://192.168.1.130/notification',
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
