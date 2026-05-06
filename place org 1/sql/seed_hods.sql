-- Update HOD passwords to 'Sgp@2026' (Strong format: 8+ chars, Upper, Special, Number)
-- Reusing the hash generated: $2b$12$MnX1p1pDg4CBS4R6SKiHHOGGsHv9rIB3u4ScGQxgx304gzYMEx9BgC

INSERT INTO users (username, password, branch) VALUES 
('hod.cs@sgp.edu', '$2b$12$MnX1p1pDg4CBS4R6SKiHHOGGsHv9rIB3u4ScGQxgx304gzYMEx9BgC', 'Computer Science'),
('hod.ee@sgp.edu', '$2b$12$MnX1p1pDg4CBS4R6SKiHHOGGsHv9rIB3u4ScGQxgx304gzYMEx9BgC', 'Electrical Engineering'),
('hod.me@sgp.edu', '$2b$12$MnX1p1pDg4CBS4R6SKiHHOGGsHv9rIB3u4ScGQxgx304gzYMEx9BgC', 'Mechanical Engineering'),
('hod.ce@sgp.edu', '$2b$12$MnX1p1pDg4CBS4R6SKiHHOGGsHv9rIB3u4ScGQxgx304gzYMEx9BgC', 'Civil Engineering'),
('hod.mt@sgp.edu', '$2b$12$MnX1p1pDg4CBS4R6SKiHHOGGsHv9rIB3u4ScGQxgx304gzYMEx9BgC', 'Metallurgy')
ON DUPLICATE KEY UPDATE password = VALUES(password);

-- Re-assign roles (safe to run again with INSERT IGNORE)
INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT id, (SELECT id FROM roles WHERE name = 'ROLE_HOD') FROM users 
WHERE username IN ('hod.cs@sgp.edu', 'hod.ee@sgp.edu', 'hod.me@sgp.edu', 'hod.ce@sgp.edu', 'hod.mt@sgp.edu');
