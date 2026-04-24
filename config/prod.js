module.exports = {
  env: {
    NODE_ENV: '"production"'
  },
  defineConstants: {
  },
  mini: {},
  h5: {
    /**
     * 如果h5端编译后体积过大，可以使用webpack-bundle-analyzer分析工具对代码体积进行分析。
     * 在h5打包配置中，添加webpack-bundle-analyzer插件。插件安装后，在h5配置中添加如下配置：
     * webpackChain(chain) {
     *   chain
     *     .plugin('analyzer')
     *     .use(require('webpack-bundle-analyzer').BundleAnalyzerPlugin, [{ analyzerPort: 8888, openAnalyzer: true }])
     * }
     * 打包后自动打开页面查看打包分析结果。
     * webpackChain 用法可以参考 [webpack-chain](https://github.com/mozilla-neutrino/webpack-chain)
     */
    // webpackChain(chain) {
    //   chain
    //     .plugin('analyzer')
    //     .use(require('webpack-bundle-analyzer').BundleAnalyzerPlugin, [{ analyzerPort: 8888, openAnalyzer: true }])
    // }
  }
}
