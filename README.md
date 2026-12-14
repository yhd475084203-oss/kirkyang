# kirkyang.cn · Kirk Yang

个人静态网站，托管于 GitHub Pages（自定义域名 `kirkyang.cn`）。

## 结构

- `index.html`、`pages/`、`downloads/` 为生成产物，改动内容请编辑 `content/`、`styles.css`、`script.js` 与 `tools/build.mjs`。
- 重新生成并校验：

```bash
node tools/build.mjs
python3 -m http.server 4173 --bind 127.0.0.1 &
node tools/verify.mjs
```

- 替换肖像或旅行照片：将图片放入 `assets/`，在 `content/site.json` 中更新路径并重新运行 `node tools/build.mjs`。
