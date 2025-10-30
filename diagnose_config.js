// 诊断脚本：检查配置一致性
const mysql = require("mysql2/promise");

async function diagnose() {
  let conn;
  try {
    // 连接 server 的数据库
    conn = await mysql.createConnection({
      host: "localhost",
      user: "root",
      password: "13249709366",
      database: "jifen",
    });

    console.log("=== 1. 检查 server 数据库 apps 表配置 ===\n");

    const [apps] = await conn.execute(
      "SELECT app_key, app_secret, name, callback_url, status FROM apps"
    );

    if (apps.length === 0) {
      console.log("❌ 错误：apps 表中没有数据！");
      return;
    }

    console.log("Server 数据库配置：");
    apps.forEach((app) => {
      console.log(`  app_key: ${app.app_key}`);
      console.log(`  app_secret: ${app.app_secret.substring(0, 32)}...`);
      console.log(`  name: ${app.name}`);
      console.log(`  callback_url: ${app.callback_url}`);
      console.log(`  status: ${app.status}`);
      console.log("");
    });

    console.log("=== 2. 检查 film_api 配置文件 ===\n");

    const filmApiConfig = require("../film_api/config/app-config");
    console.log("Film_api app-config.js 配置：");
    console.log(JSON.stringify(filmApiConfig.apps, null, 2));
    console.log("");

    console.log("=== 3. 对比检查 ===\n");

    let hasError = false;
    apps.forEach((app) => {
      const filmApiSecret = filmApiConfig.apps[app.app_key];

      if (!filmApiSecret) {
        console.log(`❌ 错误：film_api 中缺少 app_key="${app.app_key}" 的配置`);
        console.log(`   应该添加： ${app.app_key}: "${app.app_secret}"`);
        hasError = true;
      } else if (filmApiSecret !== app.app_secret) {
        console.log(`❌ 错误：app_key="${app.app_key}" 的 app_secret 不一致`);
        console.log(`   Server 数据库: ${app.app_secret}`);
        console.log(`   Film_api 配置: ${filmApiSecret}`);
        hasError = true;
      } else {
        console.log(`✅ app_key="${app.app_key}" 配置一致`);
      }
    });

    console.log("\n=== 4. 测试签名生成 ===\n");

    const crypto = require("crypto");
    const activeApp = apps.find((app) => app.status === 1);

    if (activeApp) {
      const testParams = {
        app_secret: activeApp.app_secret,
        coins: 100,
        time: Date.now(),
        userId: 55,
      };

      const signString = `app_secret=${testParams.app_secret}&coins=${testParams.coins}&time=${testParams.time}&userId=${testParams.userId}`;
      const signature = crypto
        .createHash("md5")
        .update(signString + activeApp.app_secret)
        .digest("hex");

      console.log("测试数据：");
      console.log(`  appKey: ${activeApp.app_key}`);
      console.log(`  coins: ${testParams.coins}`);
      console.log(`  userId: ${testParams.userId}`);
      console.log(`  timestamp: ${testParams.time}`);
      console.log(`\n签名字符串：\n  ${signString}`);
      console.log(`\n签名结果：\n  ${signature}`);
      console.log(`\n回调参数示例：`);
      console.log(
        JSON.stringify(
          {
            appKey: activeApp.app_key,
            userId: testParams.userId,
            coins: testParams.coins,
            timestamp: testParams.time,
            sign: signature,
            taskId: "TEST123",
            orderId: "ORDER123",
            totalCount: 1,
            completedCount: 1,
            timezone: "+08:00",
          },
          null,
          2
        )
      );
    }

    console.log("\n=== 诊断完成 ===\n");

    if (hasError) {
      console.log("❌ 发现配置不一致，请根据上述提示修复");
    } else {
      console.log("✅ 配置检查通过！");
    }
  } catch (error) {
    console.error("❌ 诊断失败：", error.message);
    console.error(error);
  } finally {
    if (conn) await conn.end();
  }
}

diagnose();
