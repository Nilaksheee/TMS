

/*-------------------------------------------------------
  1) PLAZAS TABLE
-------------------------------------------------------*/
-- CREATE TABLE IF NOT EXISTS plazas (
--   id BIGINT AUTO_INCREMENT PRIMARY KEY,
--   name VARCHAR(255) NOT NULL,
--   location VARCHAR(512),
--   latitude DECIMAL(10,8),
--   longitude DECIMAL(11,8),
--   timezone VARCHAR(64) DEFAULT 'UTC',
--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
-- );

CREATE TABLE IF NOT EXISTS plazas (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  location VARCHAR(512),

  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),

  timezone VARCHAR(64) DEFAULT 'UTC',

  --  Plaza Manager PIN (bcrypt hash)
  manager_pin VARCHAR(255),

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);



/*-------------------------------------------------------
  2) USERS TABLE
-------------------------------------------------------*/
-- CREATE TABLE IF NOT EXISTS users (
--   id BIGINT AUTO_INCREMENT PRIMARY KEY,

--   employee_id VARCHAR(64) UNIQUE,
--   employee_code VARCHAR(64) UNIQUE,
--   department VARCHAR(255),
--   designation VARCHAR(255),
--   phone VARCHAR(32),

--   name VARCHAR(255) NOT NULL,
--   email VARCHAR(255) UNIQUE NOT NULL,
--   password_hash VARCHAR(255),

--   profile_image VARCHAR(1024),            
--   dob DATE,                                    
--   gender ENUM('male','female','other') NULL,    
--   joining_date DATE,                           

--   role ENUM('admin','plaza_manager','employee') NOT NULL DEFAULT 'employee',

--   plaza_id BIGINT NULL,
--   status ENUM('active','inactive') DEFAULT 'active',

--   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

--   FOREIGN KEY (plaza_id) REFERENCES plazas(id) ON DELETE SET NULL
-- );

CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,

  employee_id VARCHAR(64) UNIQUE,
  employee_code VARCHAR(64) UNIQUE,
  department VARCHAR(255),
  designation VARCHAR(255),
  phone VARCHAR(32),

  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),

  /* ================= FORGOT PASSWORD ================= */
  reset_otp INT NULL,
  reset_otp_expiry BIGINT NULL,
  reset_otp_attempts INT DEFAULT 0,
  reset_otp_sent_at BIGINT NULL,

  profile_image VARCHAR(1024),
  dob DATE,
  gender ENUM('male','female','other') NULL,
  joining_date DATE,

  role ENUM('admin','plaza_manager','employee') 
    NOT NULL DEFAULT 'employee',

  plaza_id BIGINT NULL,
  status ENUM('active','inactive') DEFAULT 'active',

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (plaza_id) REFERENCES plazas(id) ON DELETE SET NULL
);


/*-------------------------------------------------------
  3) USER PHOTOS & FACE EMBEDDINGS TABLE
-------------------------------------------------------*/
CREATE TABLE IF NOT EXISTS user_photos (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  image_path VARCHAR(1024),      -- S3 or local file path
  embedding_json TEXT,           -- JSON encoded face embedding vector
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);



/*-------------------------------------------------------
  4) ATTENDANCE LOGS TABLE
-------------------------------------------------------*/
CREATE TABLE IF NOT EXISTS attendance_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,

  user_id BIGINT NULL,
  plaza_id BIGINT,

  capture_time DATETIME NOT NULL,
  attendance_date DATE NOT NULL,        --  NEW (VERY IMPORTANT)
  marked_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  status ENUM('success','failed','unknown','duplicate','manual')
        DEFAULT 'unknown',

  action ENUM('checkin','checkout') NULL,

  match_score FLOAT,
  image_path VARCHAR(1024),
  rule_applied VARCHAR(255),

  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),

  source ENUM('face','mobile','web','manual') DEFAULT 'face',

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (plaza_id) REFERENCES plazas(id) ON DELETE SET NULL
);


CREATE INDEX idx_attendance_user_time 
    ON attendance_logs (user_id, capture_time);



/*-------------------------------------------------------
  5) REFRESH TOKENS TABLE
-------------------------------------------------------*/
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id VARCHAR(64) PRIMARY KEY,
  user_id BIGINT NOT NULL,
  token_hash VARCHAR(255) NOT NULL,
  revoked TINYINT(1) DEFAULT 0,
  expires_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);





/*-------------------------------------------------------
  6) AUDIT LOGS TABLE
-------------------------------------------------------*/
CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NULL,
  action VARCHAR(255),
  meta JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);
