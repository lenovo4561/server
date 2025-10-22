@echo off
echo 添加 page_duration 字段到 tasks 表
echo ====================================
echo.

cd /d D:\Desktop\jifen\server\database

echo 正在执行 SQL 脚本...
mysql -u root -p < add-page-duration-field.sql

echo.
echo ====================================
echo 执行完成！
echo.
pause
