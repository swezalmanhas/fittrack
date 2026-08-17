-- =====================================================================
-- Seed data for fitness_app
-- Exercises span every muscle_group × difficulty × a representative
-- equipment mix, so Agent 2's workout-split builder always finds
-- candidates. Meals span every meal_type across a wide calorie band
-- so the diet-plan builder can hit any target.
-- =====================================================================
USE fitness_app;

INSERT INTO exercises (name, muscle_group, difficulty, equipment, instructions) VALUES
-- CHEST
('Push-Up', 'chest', 'beginner', 'bodyweight', 'Hands under shoulders, lower chest to floor, press back up.'),
('Incline Dumbbell Press', 'chest', 'intermediate', 'dumbbell', 'On an incline bench, press dumbbells up from chest level.'),
('Barbell Bench Press', 'chest', 'expert', 'barbell', 'Lie on flat bench, lower bar to mid-chest, press up.'),
('Cable Fly', 'chest', 'intermediate', 'cable', 'Stand between cable towers, bring handles together in a hug motion.'),
('Machine Chest Press', 'chest', 'beginner', 'machine', 'Sit at chest press machine, push handles forward.'),

-- BACK
('Bodyweight Row (table/rings)', 'back', 'beginner', 'bodyweight', 'Pull chest toward a fixed bar/rings, keep body straight.'),
('Dumbbell Bent-Over Row', 'back', 'intermediate', 'dumbbell', 'Hinge at hips, row dumbbell to hip, squeeze shoulder blade.'),
('Barbell Deadlift', 'back', 'expert', 'barbell', 'Hinge and lift bar from floor keeping spine neutral.'),
('Lat Pulldown', 'back', 'beginner', 'cable', 'Pull bar down to upper chest, control the return.'),
('Pull-Up', 'back', 'expert', 'bodyweight', 'Hang from bar, pull chin above bar.'),

-- LEGS
('Bodyweight Squat', 'legs', 'beginner', 'bodyweight', 'Feet shoulder-width, sit hips back and down, stand back up.'),
('Goblet Squat', 'legs', 'intermediate', 'dumbbell', 'Hold dumbbell at chest, squat down keeping torso upright.'),
('Barbell Back Squat', 'legs', 'expert', 'barbell', 'Bar on upper back, squat to depth, drive up.'),
('Leg Press', 'legs', 'intermediate', 'machine', 'Press platform away with feet shoulder-width on machine.'),
('Kettlebell Swing', 'legs', 'intermediate', 'kettlebell', 'Hinge and swing kettlebell to chest height using hips.'),

-- SHOULDERS
('Pike Push-Up', 'shoulders', 'beginner', 'bodyweight', 'Hips high, lower head toward floor between hands, press up.'),
('Dumbbell Shoulder Press', 'shoulders', 'intermediate', 'dumbbell', 'Press dumbbells overhead from shoulder height.'),
('Barbell Overhead Press', 'shoulders', 'expert', 'barbell', 'Press bar from front rack to overhead lockout.'),
('Cable Lateral Raise', 'shoulders', 'intermediate', 'cable', 'Raise cable handle out to the side to shoulder height.'),
('Machine Shoulder Press', 'shoulders', 'beginner', 'machine', 'Push handles overhead while seated.'),

-- ARMS
('Bodyweight Dip (bench)', 'arms', 'beginner', 'bodyweight', 'Hands on bench behind you, lower and press body up.'),
('Dumbbell Bicep Curl', 'arms', 'beginner', 'dumbbell', 'Curl dumbbells up toward shoulders, controlled descent.'),
('Barbell Curl', 'arms', 'intermediate', 'barbell', 'Curl bar up using biceps, keep elbows fixed.'),
('Cable Tricep Pushdown', 'arms', 'intermediate', 'cable', 'Push bar down extending elbows fully.'),
('Kettlebell Hammer Curl', 'arms', 'intermediate', 'kettlebell', 'Curl kettlebell with neutral grip.'),

-- CORE
('Plank', 'core', 'beginner', 'bodyweight', 'Hold straight body line on forearms and toes.'),
('Hanging Leg Raise', 'core', 'expert', 'bodyweight', 'Hang from bar, raise legs to hip height or above.'),
('Cable Woodchopper', 'core', 'intermediate', 'cable', 'Rotate cable diagonally across body from high to low.'),
('Kettlebell Russian Twist', 'core', 'intermediate', 'kettlebell', 'Seated, rotate kettlebell side to side.'),
('Machine Ab Crunch', 'core', 'beginner', 'machine', 'Crunch forward against machine pad resistance.'),

-- FULL BODY (beginner full-body day + PPL accessory work)
('Burpee', 'full_body', 'intermediate', 'bodyweight', 'Squat, kick to plank, push-up, jump feet in, jump up.'),
('Dumbbell Thruster', 'full_body', 'intermediate', 'dumbbell', 'Squat then press dumbbells overhead in one motion.'),
('Barbell Clean and Press', 'full_body', 'expert', 'barbell', 'Explosively lift bar to shoulders then press overhead.'),
('Kettlebell Turkish Get-Up', 'full_body', 'expert', 'kettlebell', 'Move from lying to standing while holding kettlebell overhead.'),
('Bodyweight Mountain Climber', 'full_body', 'beginner', 'bodyweight', 'In plank, drive knees alternately toward chest.');

-- No beef anywhere in this catalog. is_vegetarian follows the standard
-- Indian veg/non-veg convention: eggs, meat, poultry, and fish/seafood are
-- non-veg; dairy (whey, yogurt, cottage cheese, paneer) is vegetarian.
INSERT INTO meals (name, calories, protein, carbs, fats, meal_type, is_vegetarian) VALUES
-- BREAKFAST
('Oatmeal with Whey & Berries', 380, 30, 50, 8, 'breakfast', 1),
('Egg White Veggie Omelette', 250, 28, 10, 8, 'breakfast', 0),
('Greek Yogurt Parfait', 320, 25, 40, 6, 'breakfast', 1),
('Peanut Butter Banana Toast', 450, 18, 55, 16, 'breakfast', 1),
('Protein Pancakes', 420, 35, 45, 10, 'breakfast', 0),

-- LUNCH
('Grilled Chicken & Rice Bowl', 550, 45, 60, 12, 'lunch', 0),
('Turkey Wrap with Veggies', 480, 35, 45, 15, 'lunch', 0),
('Salmon & Quinoa Salad', 600, 40, 50, 22, 'lunch', 0),
('Tofu Stir-Fry with Brown Rice', 500, 28, 65, 14, 'lunch', 1),
('Grilled Fish & Sweet Potato Bowl', 620, 44, 58, 20, 'lunch', 0),
('Chickpea & Quinoa Salad', 520, 24, 68, 16, 'lunch', 1),
('Paneer Tikka Rice Bowl', 580, 32, 55, 22, 'lunch', 1),

-- DINNER
('Baked Chicken Breast & Vegetables', 480, 48, 30, 14, 'dinner', 0),
('Lean Turkey Stir-Fry', 540, 43, 38, 18, 'dinner', 0),
('Grilled Salmon & Asparagus', 520, 42, 15, 28, 'dinner', 0),
('Shrimp & Whole Wheat Pasta', 540, 35, 60, 12, 'dinner', 0),
('Lentil & Vegetable Curry', 460, 22, 65, 10, 'dinner', 1),
('Paneer Butter Masala with Roti', 600, 26, 62, 26, 'dinner', 1),
('Mixed Vegetable Curry with Brown Rice', 470, 16, 72, 12, 'dinner', 1),

-- SNACK
('Protein Shake', 180, 25, 8, 3, 'snack', 1),
('Almonds (small handful)', 170, 6, 6, 15, 'snack', 1),
('Cottage Cheese Cup', 140, 20, 6, 3, 'snack', 1),
('Apple with Peanut Butter', 220, 6, 25, 12, 'snack', 1),
('Rice Cakes with Tuna', 200, 22, 18, 4, 'snack', 0),
('Boiled Eggs (2)', 155, 13, 1, 11, 'snack', 0);
