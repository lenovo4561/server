const geoip = require("geoip-lite");

// 测试IP地理位置解析
const testIPs = [
  "8.8.8.8", // 美国
  "114.114.114.114", // 中国
  "203.208.60.1", // 日本
  "1.1.1.1", // 澳大利亚
  "192.168.1.1", // 内网IP（无法解析）
];

console.log("🌍 测试IP地理位置解析:\n");

const countryNames = {
  CN: "中国",
  US: "美国",
  JP: "日本",
  KR: "韩国",
  GB: "英国",
  FR: "法国",
  DE: "德国",
  CA: "加拿大",
  AU: "澳大利亚",
  IN: "印度",
  BR: "巴西",
  RU: "俄罗斯",
  SG: "新加坡",
  TH: "泰国",
  MY: "马来西亚",
  ID: "印度尼西亚",
  VN: "越南",
  PH: "菲律宾",
};

testIPs.forEach((ip) => {
  const geo = geoip.lookup(ip);
  if (geo) {
    const countryCode = geo.country;
    const country = countryNames[countryCode] || countryCode;
    console.log(`IP: ${ip}`);
    console.log(`  国家代码: ${countryCode}`);
    console.log(`  国家名称: ${country}`);
    console.log(`  城市: ${geo.city || "N/A"}`);
    console.log(`  坐标: ${geo.ll}`);
    console.log("");
  } else {
    console.log(`IP: ${ip}`);
    console.log(`  ❌ 无法解析（可能是内网IP）\n`);
  }
});

console.log("✅ 测试完成");
