# 跟读 Shadowing App

一个面向 iPhone、iPad 和桌面浏览器的英语跟读练习网页。

## 功能

- 粘贴英文文本并按句号、问号、感叹号自动分句
- 使用浏览器系统语音朗读示范
- 使用麦克风录音跟读
- 回放刚才录制的声音
- 逐句切换练习
- 文本保存在设备浏览器本地
- 支持添加到 iPhone/iPad 主屏幕

## 使用

直接打开网页，或部署到 GitHub Pages：

1. 在仓库 **Settings → Pages** 中选择 **Deploy from a branch**。
2. Branch 选择 `main`，目录选择 `/ (root)`。
3. 保存后等待几分钟，使用生成的 HTTPS 地址访问。

麦克风录音必须在 HTTPS 网站或 `localhost` 环境中使用。

## 本地开发

任意静态服务器都可以运行，例如：

```bash
python3 -m http.server 8080
```

然后打开 `http://localhost:8080`。

> iPhone 和 iPad 上录音时请使用 Safari，并允许麦克风权限。
