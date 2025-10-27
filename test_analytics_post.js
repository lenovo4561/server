/**
 * 测试Analytics API是否正常
 */

const http = require("http");

// 测试数据
const testData = {
  appKey: "H5_DETAIL_PAGE",
  events: [
    {
      eventName: "page_view",
      eventData: {
        url: "http://localhost/detail.html?taskId=13",
        pathname: "/detail.html",
        title: "测试页面",
        referrer: "",
        urlParams: { taskId: "13" },
        userAgent:
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        deviceType: "desktop",
        osType: "Windows",
        browserType: "Chrome",
        platform: "Win32",
        language: "zh-CN",
        timezone: "Asia/Shanghai",
        screenWidth: 1920,
        screenHeight: 1080,
        windowWidth: 1280,
        windowHeight: 720,
        devicePixelRatio: 1,
        ip: "127.0.0.1",
        geolocation: null,
        loadTime: 1500,
      },
      sessionId: "test_session_" + Date.now(),
      timestamp: Date.now(),
      urlParams: { taskId: 13 },
    },
  ],
  timestamp: Date.now(),
};

const postData = JSON.stringify(testData);

const options = {
  hostname: "localhost",
  port: 3000,
  path: "/api/analytics",
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(postData),
  },
};

console.log("📤 发送测试数据到 /api/analytics...");
console.log("数据:", JSON.stringify(testData, null, 2));

const req = http.request(options, (res) => {
  console.log(`\n✅ 响应状态码: ${res.statusCode}`);

  let data = "";

  res.on("data", (chunk) => {
    data += chunk;
  });

  res.on("end", () => {
    try {
      const response = JSON.parse(data);
      console.log("📥 响应数据:", JSON.stringify(response, null, 2));

      if (response.code === 200) {
        console.log("\n🎉 测试成功！数据已保存到数据库");
      } else {
        console.log("\n❌ 保存失败:", response.message);
      }
    } catch (error) {
      console.log("响应内容:", data);
    }
  });
});

req.on("error", (error) => {
  console.error("❌ 请求失败:", error.message);
});

req.write(postData);
req.end();
