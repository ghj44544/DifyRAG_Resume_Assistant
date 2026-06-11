# DifyRAG Resume Assistant Frontend

基于 Vue 3 + TypeScript + Vite + Element Plus 的前端项目，对接默认后端 `http://127.0.0.1:8000`。

## 启动

```bash
npm install
npm run dev
```

如果刚从 React 版本切换到 Vue 版本，请先重新执行 `npm install`，生成新的 `package-lock.json`。

## 建议测试顺序

1. 知识库文本新增
2. 知识库检索
3. 上传简历，验证 Dify Resume Extract
4. 新增岗位 JD，验证 Dify JD Extract
5. 执行匹配分析，验证 RAG + Dify Match/Optimize/Interview Question
6. 查看历史匹配结果

## Dify 说明

Dify API Key 在后端 `.env` 中配置，前端不保存任何密钥。匹配分析请求 timeout 为 180000 ms，长耗时阶段在前端通过阶段文案轮播提示。
