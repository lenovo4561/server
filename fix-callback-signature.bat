@echo off
chcp 65001 >nul
echo ========================================
echo 签名验证失败问题 - 快速修复工具
echo ========================================
echo.

echo [步骤 1] 诊断当前配置...
echo.
mysql -u root -p13249709366 jifen < diagnose_callback_issue.sql
echo.

pause
echo.
echo [步骤 2] 执行修复...
echo.
mysql -u root -p13249709366 jifen < fix_callback_url.sql
echo.

echo [步骤 3] 验证修复结果...
echo.
mysql -u root -p13249709366 jifen < diagnose_callback_issue.sql
echo.

echo ========================================
echo 修复完成！
echo ========================================
echo.
echo 请检查以上输出，确认：
echo 1. 回调URL已更新为: http://localhost:8080/api/task/callback
echo 2. Channel 为: CS001
echo 3. 密钥一致性检查通过
echo.
echo 接下来请：
echo 1. 重启 server 服务
echo 2. 测试任务完成回调
echo 3. 查看两端日志确认签名验证通过
echo.

pause
