@echo off
cd backend
..\apache-maven-3.9.6\bin\mvn.cmd spring-boot:run > ..\backend_log.txt 2>&1
pause
