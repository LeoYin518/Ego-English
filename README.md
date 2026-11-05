# 项目搭建
## 环境准备
- Node 24及以上

## 项目目录
- apps 前端目录
```bash
cd apps
npm init vue

Need to install the following packages:
create-vue@3.24.0
Ok to proceed? (y) 

> npx
> create-vue

┌  Vue.js - The Progressive JavaScript Framework
│
◇  请输入项目名称：
│  web
│
◇  是否使用 TypeScript 语法？
│  Yes
│
◇  请选择要包含的功能： (↑/↓ 切换，空格选择，a 全选，回车确认)
│  Router（单页面应用开发）, Pinia（状态管理）
│
◇  选择要包含的试验特性： (↑/↓ 切换，空格选择，a 全选，回车确认)
│  none
│
◇  跳过所有示例代码，创建一个空白的 Vue 项目？
│  Yes

正在初始化项目 D:\workspace\projects\study_workspace\english-fly\apps\web...
│
└  项目初始化完成，可执行以下命令：

   cd web
   npm install
   npm run dev

| 可选：使用以下命令在项目目录中初始化 Git：

   git init && git add -A && git commit -m "initial commit"
```
- server 端
```bash
cd ..
nest new server
```
