module.exports = {
  root: true,
  env: {
    es6: true,
    browser: true
  },
  extends: "eslint:recommended",
  rules: {
    "no-console": process.env.NODE_ENV === "production" ? "error" : "off",
    "no-debugger": process.env.NODE_ENV === "production" ? "error" : "off"
  },
  parserOptions: {
    ecmaVersion: 2020,
    sourceType: "module"
  }
};