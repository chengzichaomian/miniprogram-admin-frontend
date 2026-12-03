const path = require('path');
const webpack = require('webpack');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const { VueLoaderPlugin } = require('vue-loader');

const root = path.resolve(__dirname, '..');

function styleRules(isProduction) {
  const styleLoader = isProduction
    ? { loader: MiniCssExtractPlugin.loader, options: { esModule: false, publicPath: './' } }
    : 'style-loader';
  const cssChain = [styleLoader, 'css-loader', 'postcss-loader'];
  return [
    { test: /\.scss$/, use: [...cssChain, 'sass-loader'] },
    { test: /\.css$/, use: cssChain }
  ];
}

module.exports = ({ mode }) => {
  const isProduction = mode === 'production';
  return {
    mode,
    entry: { app: './src/main.js' },
    context: root,
    output: {
      path: path.join(root, 'dist'),
      filename: isProduction ? '[name].[contenthash:7].js' : '[name].js',
      chunkFilename: isProduction ? '[name].[contenthash:7].chunk.js' : '[name].chunk.js',
      publicPath: isProduction ? 'dist/' : '/',
      clean: isProduction
    },
    resolve: {
      extensions: ['.js', '.json', '.vue'],
      alias: { '@': path.join(root, 'src') }
    },
    module: {
      rules: [
        {
          test: /\.js$/,
          exclude: /node_modules/,
          use: { loader: 'babel-loader', options: { cacheDirectory: true } }
        },
        { test: /\.vue$/, loader: 'vue-loader' },
        {
          test: /\.(png|jpe?g|gif|svg|woff2?|eot|ttf)$/,
          type: 'asset',
          generator: { filename: 'assets/[name].[hash:7][ext]' }
        },
        ...styleRules(isProduction)
      ]
    },
    devtool: isProduction ? false : 'eval-cheap-module-source-map',
    plugins: [
      new VueLoaderPlugin(),
      new MiniCssExtractPlugin({ filename: '[name].[contenthash:7].css' }),
      new webpack.DefinePlugin({
        'process.mode': JSON.stringify(mode),
        'process.configPath': JSON.stringify('./config/'),
        /* Vue / vue-i18n 的编译期开关，显式声明后能被 tree-shaking 正确剔除 */
        __VUE_OPTIONS_API__: JSON.stringify(true),
        __VUE_PROD_DEVTOOLS__: JSON.stringify(false),
        __VUE_I18N_FULL_INSTALL__: JSON.stringify(true),
        __VUE_I18N_LEGACY_API__: JSON.stringify(false),
        __INTLIFY_PROD_DEVTOOLS__: JSON.stringify(false)
      })
    ],
    performance: { hints: false },
    stats: 'errors-warnings'
  };
};
