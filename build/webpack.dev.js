const path = require('path');
const { merge } = require('webpack-merge');
const webpackBase = require('./webpack.base.js');
const HtmlWebpackPlugin = require('html-webpack-plugin');

const root = path.resolve(__dirname, '..');
const port = 8080;

/**
 * 开发环境：本地静态服务 + 接口代理。
 *
 * 后端网关地址通过环境变量 ZEKUN_API_TARGET 指定（默认指向本机 stub）：
 *   ZEKUN_API_TARGET=http://127.0.0.1:9090 npm run dev
 * 若没有后端，可先在另一个终端执行 npm run mock 启动自带接口桩，
 * 或把 config/app.json 的 mock 改为 true 使用纯前端 Mock 数据。
 */
const apiTarget = process.env.ZEKUN_API_TARGET || 'http://127.0.0.1:9090';

module.exports = merge(webpackBase({ mode: 'development' }), {
  devServer: {
    port,
    host: 'localhost',
    hot: true,
    open: false,
    historyApiFallback: true,
    static: [{ directory: root, publicPath: '/' }],
    client: { overlay: { errors: true, warnings: false } },
    proxy: [
      {
        context: ['/api/zentao', '/api/system', '/api/miniapp'],
        target: apiTarget,
        changeOrigin: true
      }
    ]
  },
  plugins: [
    new HtmlWebpackPlugin({
      inject: true,
      filename: 'index.html',
      template: path.join(root, 'src/index.html'),
      favicon: path.join(root, 'src/assets/favicon.svg')
    })
  ]
});
