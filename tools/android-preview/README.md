# Tier0 安卓下载本地模拟

在仓库根目录分别运行 `PORT=4178 npm start` 和 `node tools/android-preview/server.mjs`，再打开 [本地模拟器](http://127.0.0.1:4179/)。仅监听本机。模拟器位于 tools，发布目录 site 不加载模拟代码。

## 进入页面时的行为

- 确认已安装时先显示确认框，点「打开」才尝试唤起。点「取消」或关闭都留在原页。
- 无法确认安装状态时先显示「打开 Tier0」，点「打开」交给安卓系统处理，点「下载」进入商店流程。模拟三星已安装但检测返回空时，点「打开」仍可进入应用。
- 模拟器只在本地替代设备信息和系统接口。网页只在 getInstalledRelatedApps 返回对应包名时显示已安装。真实检测需要 Android 包声明官网关联及浏览器支持，参见 [Chrome 关联应用检测](https://developer.chrome.com/docs/capabilities/get-installed-related-apps)。无检测结果时也提供下载选项，不宣称用户未安装。
- 唤起回退链接带 download=1，跳过再次检测，避免循环。拦截且没有回退时仍可手动点「下载应用」。

进入下载流程后，系统浏览器识别到的机型优先于二维码中的品牌。未知机型使用二维码中合法的商店选项，两者都缺失时显示选择抽屉。安卓微信等内置浏览器提示使用系统浏览器。iPhone 进入页面时不弹窗，点「选择应用商店」后可查看华为、小米、vivo 的商店网页，或复制 OPPO、荣耀的链接到安卓手机打开。链接复制失败时允许手动复制。

## 测试

- 运行 `node --test tools/android-brand.test.js` 和 `npm run check`。
- 在两个服务运行、可用 Chrome 且 Node 能加载 playwright 的环境运行 `node tools/android-preview/check.cjs`。设置 SHOTS 为已存在的仓库外目录可保存截图和结果。用安装了 zxing-cpp 和 Pillow 的 Python 在该截图目录运行 decode.py，核对 15 张二维码。
- 在正式签名的 Android 设备上分别验证已安装、未安装、拒绝打开、已登录、未登录、微信内扫码和系统浏览器打开。验证每家商店实际显示 Tier0 详情页。浏览器模拟仅检查网页和跳转参数，不会实际安装应用。
