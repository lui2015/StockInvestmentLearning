# 股票投资学习平台

一个面向股票投资新手到进阶用户的综合学习平台，提供系统化的图文/视频课程、社区交流互动功能、以及激励用户持续学习与分享的成长体系。

## 功能特性

- 📚 **课程学习系统**：分类→课程→章节→课时，支持图文和视频
- 💬 **社区互动**：发帖、评论、点赞、收藏、关注
- 🏆 **成长体系**：积分系统 + 六级等级（书生→秀才→举人→榜眼→探花→状元）
- 🛠️ **管理后台**：课程管理、Banner管理、帖子审核、用户管理、数据统计
- 🖼️ **首页Banner轮播**：后台可配置标题/副标题/背景/链接
- 🎨 **多主题切换**：赛博朋克（默认）、经典白、暗夜模式、自然绿

## 技术栈

- **前端**：React 18 + TypeScript + Vite + React Router + Zustand
- **后端**：Express + TypeScript + SQLite (better-sqlite3)
- **认证**：JWT + bcrypt

## 快速开始

### 安装依赖

```bash
npm run install:all
```

### 初始化数据库（含示例数据）

```bash
cd server && npm run seed
```

### 启动开发服务器

```bash
npm run dev
```

前端运行在 http://localhost:5174，后端运行在 http://localhost:3001

### 演示账号

| 角色 | 用户名 | 密码 |
|------|------|------|
| 管理员 | admin | admin123 |
| 普通用户 | user1 | 123456 |

## 项目结构

```
├── client/                 # 前端 React 应用
│   ├── src/
│   │   ├── components/     # 公共组件
│   │   ├── pages/          # 页面组件
│   │   │   └── admin/      # 管理后台页面
│   │   ├── store/          # Zustand 状态管理
│   │   ├── utils/          # 工具函数
│   │   └── styles/         # 全局样式
│   └── index.html
├── server/                 # 后端 Express 应用
│   ├── src/
│   │   ├── routes/         # API 路由
│   │   ├── middleware/     # 中间件
│   │   ├── database.ts     # 数据库初始化
│   │   ├── seed.ts         # 种子数据
│   │   └── index.ts        # 服务器入口
│   └── data/               # SQLite 数据库文件
├── docs/                   # 文档
│   └── requirements.md     # 需求文档
└── package.json
```

## API 接口

### 认证
- `POST /api/auth/register` - 注册
- `POST /api/auth/login` - 登录
- `GET /api/auth/me` - 获取当前用户

### 课程
- `GET /api/courses/categories` - 获取分类
- `GET /api/courses` - 获取课程列表
- `GET /api/courses/:id` - 获取课程详情
- `GET /api/courses/lessons/:id` - 获取课时
- `POST /api/courses/lessons/:id/complete` - 完成课时
- `GET /api/courses/:id/progress` - 获取学习进度

### 社区
- `GET /api/posts` - 获取帖子列表
- `GET /api/posts/:id` - 获取帖子详情
- `POST /api/posts` - 发帖
- `POST /api/posts/:id/like` - 点赞
- `POST /api/posts/:id/favorite` - 收藏

### 评论
- `GET /api/comments/post/:postId` - 获取评论
- `POST /api/comments` - 发表评论

### 积分
- `GET /api/points/records` - 积分记录
- `GET /api/points/rules` - 积分规则
- `GET /api/points/levels` - 等级列表

### 管理后台
- `GET /api/admin/stats` - 数据统计
- `POST/PUT/DELETE /api/admin/courses` - 课程管理
- `POST/PUT/DELETE /api/admin/chapters` - 章节管理
- `POST/PUT/DELETE /api/admin/lessons` - 课时管理
- `GET/PUT /api/admin/posts` - 帖子审核
- `GET/PUT /api/admin/users` - 用户管理
