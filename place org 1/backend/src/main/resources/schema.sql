-- Roles table
CREATE TABLE IF NOT EXISTS roles (
  id INT IDENTITY PRIMARY KEY,
  name VARCHAR(20) NOT NULL
);

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id BIGINT IDENTITY PRIMARY KEY,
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
  id BIGINT IDENTITY PRIMARY KEY,
  user_id BIGINT,
  full_name VARCHAR(255),
  enrollment_number VARCHAR(255),
  branch VARCHAR(255),
  semester VARCHAR(255),
  phone VARCHAR(255),
  skills CLOB,
  projects CLOB,
  education_details CLOB,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Approved Staff table (TPO and HOD accounts added by Principal)
CREATE TABLE IF NOT EXISTS approved_staff (
  id BIGINT IDENTITY PRIMARY KEY,
  email VARCHAR(50) NOT NULL UNIQUE,
  role VARCHAR(20) NOT NULL,
  full_name VARCHAR(255),
  department VARCHAR(255),
  phone VARCHAR(15),
  created_by BIGINT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  approved BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Initial Roles
INSERT INTO roles(name) VALUES('ROLE_STUDENT');
INSERT INTO roles(name) VALUES('ROLE_HOD');
INSERT INTO roles(name) VALUES('ROLE_TPO');
INSERT INTO roles(name) VALUES('ROLE_PRINCIPAL');
