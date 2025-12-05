

-- 1) PLAZAS TABLE
CREATE TABLE IF NOT EXISTS plazas (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  location VARCHAR(512),
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  timezone VARCHAR(64) DEFAULT 'UTC',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2) USERS TABLE (Admin + Plaza Managers + Employees Login Users)
CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  name VARCHAR(255),
  role ENUM('admin','plaza_manager','employee') NOT NULL DEFAULT 'employee',
  plaza_id BIGINT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (plaza_id) REFERENCES plazas(id) ON DELETE SET NULL
);

-- 3) EMPLOYEES TABLE (Staff with Attendance + Photo Embeddings)
CREATE TABLE IF NOT EXISTS employees (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_code VARCHAR(64) UNIQUE,
  name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(32),
  plaza_id BIGINT,
  status ENUM('active','inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (plaza_id) REFERENCES plazas(id) ON DELETE CASCADE
);

-- 4) EMPLOYEE PHOTOS TABLE (Face Images + Embeddings)
CREATE TABLE IF NOT EXISTS employee_photos (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_id BIGINT NOT NULL,
  image_path VARCHAR(1024),
  embedding_json TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

-- 5) ATTENDANCE LOGS TABLE
CREATE TABLE IF NOT EXISTS attendance_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_id BIGINT NULL,
  plaza_id BIGINT,
  capture_time DATETIME,
  marked_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status ENUM('success','failed','unknown','duplicate','manual') DEFAULT 'unknown',
  match_score FLOAT,
  image_path VARCHAR(1024),
  rule_applied VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE SET NULL,
  FOREIGN KEY (plaza_id) REFERENCES plazas(id) ON DELETE SET NULL
);

-- Index to speed duplicate detection & attendance queries
CREATE INDEX idx_attendance_employee_time 
ON attendance_logs (employee_id, capture_time);

-- 6) REFRESH TOKENS TABLE (for JWT refresh token rotation)
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id VARCHAR(64) PRIMARY KEY,
  user_id BIGINT NOT NULL,
  token_hash VARCHAR(255) NOT NULL,
  revoked TINYINT(1) DEFAULT 0,
  expires_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 7) AUDIT LOGS TABLE (Action history: account created, attendance edited, etc.)
CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NULL,
  action VARCHAR(255),
  meta JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);




