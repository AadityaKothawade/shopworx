process.env.VUE_APP_VERSION = require('./package.json').version;

module.exports = {
  publicPath: './',
  devServer: {
    proxy: {
      '/server': {
        target: 'http://20.193.239.107/server',
        changeOrigin: true,
        pathRewrite: {
          '^/server': '',
        },
      },
      '/assets': {
        target: 'http://20.193.239.107/assets',
        changeOrigin: true,
        pathRewrite: {
          '^/assets': '',
        },
      },
      '/sse': {
        target: 'http://20.193.239.107/sse',
        changeOrigin: true,
        pathRewrite: {
          '^/sse': '',
        },
      },
      '/notification': {
        target: 'http://20.193.239.107/notification',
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
