import "dotenv/config";
import Koa from "koa";
import bodyParser from "koa-bodyparser";
import json from "koa-json";
import logger from "koa-logger";
import cors from "@koa/cors";
import serve from "koa-static";
import path from "path";
import config from "./config";
import { testConnection, syncDatabase } from "./config/database";
import { errorHandler } from "./middleware/error.middleware";
import router from "./routes";
import analyticsRouter from "./routes/analytics.route";
import { initDatabase } from "./utils/init";

const app = new Koa();

// 错误处理
app.on("error", (err, ctx) => {
  console.error("服务器错误:", err);
});

// 中间件
app.use(errorHandler);
app.use(cors());
app.use(bodyParser());
app.use(json());

// 开发环境启用日志
if (config.env === "development") {
  app.use(logger());
}

// 静态文件服务 - 提供上传的图片访问
app.use(serve(path.join(__dirname, "../public")));

// 路由
app.use(router.routes());
app.use(router.allowedMethods());

// 数据分析路由
app.use(analyticsRouter.routes());
app.use(analyticsRouter.allowedMethods());

// 启动服务器
const start = async () => {
  try {
    // 测试数据库连接
    await testConnection();

    // 同步数据库模型（开发环境）
    if (config.env === "development") {
      await syncDatabase(false); // false: 不删除现有表

      // 检查是否需要初始化数据
      const { User } = await import("./models");
      const userCount = await User.count();

      if (userCount === 0) {
        console.log("检测到数据库为空，开始初始化数据...");
        await initDatabase();
      }
    }

    // 启动服务器
    app.listen(config.port, () => {
      console.log("=================================");
      console.log(`🚀 服务器运行在: http://localhost:${config.port}`);
      console.log(`📝 环境: ${config.env}`);
      console.log(`📅 时间: ${new Date().toLocaleString("zh-CN")}`);
      console.log("=================================");
    });
  } catch (error) {
    console.error("❌ 服务器启动失败:", error);
    process.exit(1);
  }
};

start();

export default app;
