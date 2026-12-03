/**
 * 运行时配置加载。
 *
 * 生产构建不把配置打进 bundle：部署后改 config/*.json 即可生效（切环境不用重新打包）。
 * 开发环境同样通过静态服务读取 ./config/，保证「开发 = 生产」行为一致。
 */
async function fetchJSON(fileName) {
  const response = await window.fetch(process.configPath + fileName, { cache: 'no-cache' });
  return response.json();
}

export async function initAppConfig() {
  const [app, sdk] = await Promise.all([fetchJSON('app.json'), fetchJSON('sdk.json')]);
  return { ...app, sdk };
}
