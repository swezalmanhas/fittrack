-- =====================================================================
-- AI-Powered Dynamic Gym & Fitness Web App — MySQL 8 schema
-- Agent 1 (Schema Agent) output. Consumed by:
--   - TypeORM entities (backend/src/entities/*.entity.ts) mirror this 1:1
--   - Agent 2 (Business Logic) only needs the ENUM vocabularies below
-- =====================================================================

CREATE DATABASE IF NOT EXISTS fitness_app
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE fitness_app;

SET FOREIGN_KEY_CHECKS = 0;

-- ---------------------------------------------------------------------
-- users
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(120)  NOT NULL,
  email         VARCHAR(255)  NOT NULL UNIQUE,
  password_hash VARCHAR(255)  NOT NULL,
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- user_metrics  (1:1 latest snapshot per user — the single source every
-- calculator reads from; bmi_history/workout_plans/diet_plans are
-- *derived*, never authoritative)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_metrics (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  user_id          INT NOT NULL,
  age              TINYINT UNSIGNED NOT NULL,           -- 13..100 enforced in app layer
  gender           ENUM('male','female') NOT NULL,
  height           DECIMAL(5,2) NOT NULL,                -- cm
  weight           DECIMAL(5,2) NOT NULL,                -- kg
  activity_level   ENUM('sedentary','light','moderate','active','very_active') NOT NULL,
  goal             ENUM('lose_weight','maintain','gain_muscle') NOT NULL,
  experience_level ENUM('beginner','intermediate','expert') NOT NULL,
  diet_preference  ENUM('veg','non_veg') NOT NULL DEFAULT 'non_veg',
  updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_metrics_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uq_user_metrics_user (user_id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- bmi_history  (append-only log — every recompute inserts a new row)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS bmi_history (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  bmi_value   DECIMAL(5,2) NOT NULL,
  category    ENUM('underweight','normal','overweight','obese') NOT NULL,
  recorded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_bmi_history_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  KEY idx_bmi_history_user_time (user_id, recorded_at)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- exercises  (catalog — filterable by muscle group / equipment / difficulty)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS exercises (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(150) NOT NULL,
  muscle_group ENUM('chest','back','legs','shoulders','arms','core','full_body') NOT NULL,
  difficulty   ENUM('beginner','intermediate','expert') NOT NULL,
  equipment    ENUM('bodyweight','dumbbell','barbell','machine','cable','kettlebell') NOT NULL,
  instructions TEXT NOT NULL,
  KEY idx_exercises_filter (muscle_group, difficulty, equipment)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- workout_plans  (generated rows — one per exercise-slot per day, per user)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS workout_plans (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  user_id      INT NOT NULL,
  day          TINYINT UNSIGNED NOT NULL,       -- 1..6 (day index within the weekly split)
  muscle_group ENUM('chest','back','legs','shoulders','arms','core','full_body') NOT NULL,
  exercise_id  INT NOT NULL,
  sets         TINYINT UNSIGNED NOT NULL,
  reps         VARCHAR(20) NOT NULL,            -- e.g. "8-12" (rep range depends on goal)
  generated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_workout_plans_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_workout_plans_exercise FOREIGN KEY (exercise_id) REFERENCES exercises(id),
  KEY idx_workout_plans_user_day (user_id, day)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- meals  (catalog — filterable by calorie/macro targets)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS meals (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(150) NOT NULL,
  calories      SMALLINT UNSIGNED NOT NULL,
  protein       SMALLINT UNSIGNED NOT NULL,   -- grams
  carbs         SMALLINT UNSIGNED NOT NULL,   -- grams
  fats          SMALLINT UNSIGNED NOT NULL,   -- grams
  meal_type     ENUM('breakfast','lunch','dinner','snack') NOT NULL,
  is_vegetarian TINYINT(1) NOT NULL DEFAULT 0,
  KEY idx_meals_filter (meal_type, calories, is_vegetarian)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- diet_plans  (generated rows — one per meal-slot per day, per user)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS diet_plans (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  user_id      INT NOT NULL,
  meal_id      INT NOT NULL,
  quantity     DECIMAL(4,2) NOT NULL DEFAULT 1.00,  -- serving multiplier to hit target macros
  day          TINYINT UNSIGNED NOT NULL,           -- 1..7
  generated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_diet_plans_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_diet_plans_meal FOREIGN KEY (meal_id) REFERENCES meals(id),
  KEY idx_diet_plans_user_day (user_id, day)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- progress_logs  (user-entered weight over time → BMI trend on dashboard)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS progress_logs (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  weight  DECIMAL(5,2) NOT NULL,
  date    DATE NOT NULL,
  CONSTRAINT fk_progress_logs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  KEY idx_progress_logs_user_date (user_id, date)
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;
