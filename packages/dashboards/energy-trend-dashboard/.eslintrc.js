module.exports = {
  root: true,
  env: {
    node: true,
  },
  extends: [
    'plugin:vue/essential',
    '@vue/airbnb',
  ],
  parserOptions: {
    parser: 'babel-eslint',
  },
  rules: {
    'no-console': process.env.NODE_ENV === 'production' ? 'off' : 'off',
    'no-debugger': process.env.NODE_ENV === 'production' ? 'error' : 'off',
    'class-methods-use-this': 'off',
    'func-names': 'off',
    'global-require': 'off',
    'max-len': 'off',
    'no-param-reassign': 'off',
    'no-restricted-globals': 'off',
    'no-shadow': 'off',
    'no-underscore-dangle': 'off',
    'max-classes-per-file': 'off',
    'import/no-extraneous-dependencies': ['error', {
      packageDir: [
        __dirname,
      ],
    }],
  },
};
