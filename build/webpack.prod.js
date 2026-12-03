const path = require('path');
const { merge } = require('webpack-merge');
const webpackBase = require('./webpack.base.js');
const HtmlWebpackPlugin = require('html-webpack-plugin');

const root = path.resolve(__dirname, '..');

module.exports = merge(webpackBase({ mode: 'production' }), {
  optimization: {
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendor',
          priority: 10,
          reuseExistingChunk: true
        }
      }
    },
    runtimeChunk: 'single'
  },
  plugins: [
    new HtmlWebpackPlugin({
      inject: true,
      filename: '../index.html',
      template: path.join(root, 'src/index.html'),
      favicon: path.join(root, 'src/assets/favicon.svg'),
      minify: { collapseWhitespace: true, removeComments: true }
    })
  ]
});
