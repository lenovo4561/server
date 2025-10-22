@echo off
echo 正在创建数据库...
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p -e "CREATE DATABASE IF NOT EXISTS koa_admin CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
echo.
echo 数据库创建完成！
pause
