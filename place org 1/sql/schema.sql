-- Create database
CREATE DATABASE IF NOT EXISTS placement_portal;
USE placement_portal;

-- Roles table
CREATE TABLE IF NOT EXISTS roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(20) NOT NULL
);

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(120) NOT NULL
);

-- User roles junction table
CREATE TABLE IF NOT EXISTS user_roles (
  user_id BIGINT NOT NULL,
  role_id INT NOT NULL,
  PRIMARY KEY (user_id, role_id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- Students table
CREATE TABLE IF NOT EXISTS students (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT,
  full_name VARCHAR(255),
  enrollment_number VARCHAR(255),
  branch VARCHAR(255),
  semester VARCHAR(255),
  phone VARCHAR(255),
  skills TEXT,
  projects TEXT,
  education_details TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Initial Roles
INSERT INTO roles(name) VALUES('ROLE_STUDENT');
INSERT INTO roles(name) VALUES('ROLE_HOD');
INSERT INTO roles(name) VALUES('ROLE_TPO');
INSERT INTO roles(name) VALUES('ROLE_PRINCIPAL');
