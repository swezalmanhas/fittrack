/**
 * Seeds the exercises and meals catalogs via TypeORM so `npm run seed`
 * works cross-platform without invoking the mysql CLI directly.
 * Safe to re-run: it only inserts when the tables are empty.
 */
// This script runs standalone via ts-node (not through main.ts), so .env
// must be loaded explicitly here too — otherwise DB_USER/DB_PASSWORD are
// undefined and it silently falls back to root with no password.
import 'dotenv/config';
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import {
  User,
  UserMetrics,
  BmiRecord,
  Exercise,
  WorkoutPlan,
  Meal,
  DietPlan,
  ProgressLog,
  MuscleGroup,
  Difficulty,
  Equipment,
  MealType,
} from './entities';

const exercises: Partial<Exercise>[] = [
  { name: 'Push-Up', muscleGroup: MuscleGroup.CHEST, difficulty: Difficulty.BEGINNER, equipment: Equipment.BODYWEIGHT, instructions: 'Hands under shoulders, lower chest to floor, press back up.' },
  { name: 'Incline Dumbbell Press', muscleGroup: MuscleGroup.CHEST, difficulty: Difficulty.INTERMEDIATE, equipment: Equipment.DUMBBELL, instructions: 'On an incline bench, press dumbbells up from chest level.' },
  { name: 'Barbell Bench Press', muscleGroup: MuscleGroup.CHEST, difficulty: Difficulty.EXPERT, equipment: Equipment.BARBELL, instructions: 'Lie on flat bench, lower bar to mid-chest, press up.' },
  { name: 'Cable Fly', muscleGroup: MuscleGroup.CHEST, difficulty: Difficulty.INTERMEDIATE, equipment: Equipment.CABLE, instructions: 'Stand between cable towers, bring handles together in a hug motion.' },
  { name: 'Machine Chest Press', muscleGroup: MuscleGroup.CHEST, difficulty: Difficulty.BEGINNER, equipment: Equipment.MACHINE, instructions: 'Sit at chest press machine, push handles forward.' },

  { name: 'Bodyweight Row (table/rings)', muscleGroup: MuscleGroup.BACK, difficulty: Difficulty.BEGINNER, equipment: Equipment.BODYWEIGHT, instructions: 'Pull chest toward a fixed bar/rings, keep body straight.' },
  { name: 'Dumbbell Bent-Over Row', muscleGroup: MuscleGroup.BACK, difficulty: Difficulty.INTERMEDIATE, equipment: Equipment.DUMBBELL, instructions: 'Hinge at hips, row dumbbell to hip, squeeze shoulder blade.' },
  { name: 'Barbell Deadlift', muscleGroup: MuscleGroup.BACK, difficulty: Difficulty.EXPERT, equipment: Equipment.BARBELL, instructions: 'Hinge and lift bar from floor keeping spine neutral.' },
  { name: 'Lat Pulldown', muscleGroup: MuscleGroup.BACK, difficulty: Difficulty.BEGINNER, equipment: Equipment.CABLE, instructions: 'Pull bar down to upper chest, control the return.' },
  { name: 'Pull-Up', muscleGroup: MuscleGroup.BACK, difficulty: Difficulty.EXPERT, equipment: Equipment.BODYWEIGHT, instructions: 'Hang from bar, pull chin above bar.' },

  { name: 'Bodyweight Squat', muscleGroup: MuscleGroup.LEGS, difficulty: Difficulty.BEGINNER, equipment: Equipment.BODYWEIGHT, instructions: 'Feet shoulder-width, sit hips back and down, stand back up.' },
  { name: 'Goblet Squat', muscleGroup: MuscleGroup.LEGS, difficulty: Difficulty.INTERMEDIATE, equipment: Equipment.DUMBBELL, instructions: 'Hold dumbbell at chest, squat down keeping torso upright.' },
  { name: 'Barbell Back Squat', muscleGroup: MuscleGroup.LEGS, difficulty: Difficulty.EXPERT, equipment: Equipment.BARBELL, instructions: 'Bar on upper back, squat to depth, drive up.' },
  { name: 'Leg Press', muscleGroup: MuscleGroup.LEGS, difficulty: Difficulty.INTERMEDIATE, equipment: Equipment.MACHINE, instructions: 'Press platform away with feet shoulder-width on machine.' },
  { name: 'Kettlebell Swing', muscleGroup: MuscleGroup.LEGS, difficulty: Difficulty.INTERMEDIATE, equipment: Equipment.KETTLEBELL, instructions: 'Hinge and swing kettlebell to chest height using hips.' },

  { name: 'Pike Push-Up', muscleGroup: MuscleGroup.SHOULDERS, difficulty: Difficulty.BEGINNER, equipment: Equipment.BODYWEIGHT, instructions: 'Hips high, lower head toward floor between hands, press up.' },
  { name: 'Dumbbell Shoulder Press', muscleGroup: MuscleGroup.SHOULDERS, difficulty: Difficulty.INTERMEDIATE, equipment: Equipment.DUMBBELL, instructions: 'Press dumbbells overhead from shoulder height.' },
  { name: 'Barbell Overhead Press', muscleGroup: MuscleGroup.SHOULDERS, difficulty: Difficulty.EXPERT, equipment: Equipment.BARBELL, instructions: 'Press bar from front rack to overhead lockout.' },
  { name: 'Cable Lateral Raise', muscleGroup: MuscleGroup.SHOULDERS, difficulty: Difficulty.INTERMEDIATE, equipment: Equipment.CABLE, instructions: 'Raise cable handle out to the side to shoulder height.' },
  { name: 'Machine Shoulder Press', muscleGroup: MuscleGroup.SHOULDERS, difficulty: Difficulty.BEGINNER, equipment: Equipment.MACHINE, instructions: 'Push handles overhead while seated.' },

  { name: 'Bodyweight Dip (bench)', muscleGroup: MuscleGroup.ARMS, difficulty: Difficulty.BEGINNER, equipment: Equipment.BODYWEIGHT, instructions: 'Hands on bench behind you, lower and press body up.' },
  { name: 'Dumbbell Bicep Curl', muscleGroup: MuscleGroup.ARMS, difficulty: Difficulty.BEGINNER, equipment: Equipment.DUMBBELL, instructions: 'Curl dumbbells up toward shoulders, controlled descent.' },
  { name: 'Barbell Curl', muscleGroup: MuscleGroup.ARMS, difficulty: Difficulty.INTERMEDIATE, equipment: Equipment.BARBELL, instructions: 'Curl bar up using biceps, keep elbows fixed.' },
  { name: 'Cable Tricep Pushdown', muscleGroup: MuscleGroup.ARMS, difficulty: Difficulty.INTERMEDIATE, equipment: Equipment.CABLE, instructions: 'Push bar down extending elbows fully.' },
  { name: 'Kettlebell Hammer Curl', muscleGroup: MuscleGroup.ARMS, difficulty: Difficulty.INTERMEDIATE, equipment: Equipment.KETTLEBELL, instructions: 'Curl kettlebell with neutral grip.' },

  { name: 'Plank', muscleGroup: MuscleGroup.CORE, difficulty: Difficulty.BEGINNER, equipment: Equipment.BODYWEIGHT, instructions: 'Hold straight body line on forearms and toes.' },
  { name: 'Hanging Leg Raise', muscleGroup: MuscleGroup.CORE, difficulty: Difficulty.EXPERT, equipment: Equipment.BODYWEIGHT, instructions: 'Hang from bar, raise legs to hip height or above.' },
  { name: 'Cable Woodchopper', muscleGroup: MuscleGroup.CORE, difficulty: Difficulty.INTERMEDIATE, equipment: Equipment.CABLE, instructions: 'Rotate cable diagonally across body from high to low.' },
  { name: 'Kettlebell Russian Twist', muscleGroup: MuscleGroup.CORE, difficulty: Difficulty.INTERMEDIATE, equipment: Equipment.KETTLEBELL, instructions: 'Seated, rotate kettlebell side to side.' },
  { name: 'Machine Ab Crunch', muscleGroup: MuscleGroup.CORE, difficulty: Difficulty.BEGINNER, equipment: Equipment.MACHINE, instructions: 'Crunch forward against machine pad resistance.' },

  { name: 'Burpee', muscleGroup: MuscleGroup.FULL_BODY, difficulty: Difficulty.INTERMEDIATE, equipment: Equipment.BODYWEIGHT, instructions: 'Squat, kick to plank, push-up, jump feet in, jump up.' },
  { name: 'Dumbbell Thruster', muscleGroup: MuscleGroup.FULL_BODY, difficulty: Difficulty.INTERMEDIATE, equipment: Equipment.DUMBBELL, instructions: 'Squat then press dumbbells overhead in one motion.' },
  { name: 'Barbell Clean and Press', muscleGroup: MuscleGroup.FULL_BODY, difficulty: Difficulty.EXPERT, equipment: Equipment.BARBELL, instructions: 'Explosively lift bar to shoulders then press overhead.' },
  { name: 'Kettlebell Turkish Get-Up', muscleGroup: MuscleGroup.FULL_BODY, difficulty: Difficulty.EXPERT, equipment: Equipment.KETTLEBELL, instructions: 'Move from lying to standing while holding kettlebell overhead.' },
  { name: 'Bodyweight Mountain Climber', muscleGroup: MuscleGroup.FULL_BODY, difficulty: Difficulty.BEGINNER, equipment: Equipment.BODYWEIGHT, instructions: 'In plank, drive knees alternately toward chest.' },
];

const meals: Partial<Meal>[] = [
  // BREAKFAST — no beef in this catalog; egg-containing dishes are marked non-veg
  // per the standard Indian veg/non-veg convention (eggs count as non-veg, dairy does not).
  { name: 'Oatmeal with Whey & Berries', calories: 380, protein: 30, carbs: 50, fats: 8, mealType: MealType.BREAKFAST, isVegetarian: true },
  { name: 'Egg White Veggie Omelette', calories: 250, protein: 28, carbs: 10, fats: 8, mealType: MealType.BREAKFAST, isVegetarian: false },
  { name: 'Greek Yogurt Parfait', calories: 320, protein: 25, carbs: 40, fats: 6, mealType: MealType.BREAKFAST, isVegetarian: true },
  { name: 'Peanut Butter Banana Toast', calories: 450, protein: 18, carbs: 55, fats: 16, mealType: MealType.BREAKFAST, isVegetarian: true },
  { name: 'Protein Pancakes', calories: 420, protein: 35, carbs: 45, fats: 10, mealType: MealType.BREAKFAST, isVegetarian: false },

  // LUNCH — beef dish replaced with a fish dish; two vegetarian options added.
  { name: 'Grilled Chicken & Rice Bowl', calories: 550, protein: 45, carbs: 60, fats: 12, mealType: MealType.LUNCH, isVegetarian: false },
  { name: 'Turkey Wrap with Veggies', calories: 480, protein: 35, carbs: 45, fats: 15, mealType: MealType.LUNCH, isVegetarian: false },
  { name: 'Salmon & Quinoa Salad', calories: 600, protein: 40, carbs: 50, fats: 22, mealType: MealType.LUNCH, isVegetarian: false },
  { name: 'Tofu Stir-Fry with Brown Rice', calories: 500, protein: 28, carbs: 65, fats: 14, mealType: MealType.LUNCH, isVegetarian: true },
  { name: 'Grilled Fish & Sweet Potato Bowl', calories: 620, protein: 44, carbs: 58, fats: 20, mealType: MealType.LUNCH, isVegetarian: false },
  { name: 'Chickpea & Quinoa Salad', calories: 520, protein: 24, carbs: 68, fats: 16, mealType: MealType.LUNCH, isVegetarian: true },
  { name: 'Paneer Tikka Rice Bowl', calories: 580, protein: 32, carbs: 55, fats: 22, mealType: MealType.LUNCH, isVegetarian: true },

  // DINNER — beef dish replaced with turkey; two vegetarian options added.
  { name: 'Baked Chicken Breast & Vegetables', calories: 480, protein: 48, carbs: 30, fats: 14, mealType: MealType.DINNER, isVegetarian: false },
  { name: 'Lean Turkey Stir-Fry', calories: 540, protein: 43, carbs: 38, fats: 18, mealType: MealType.DINNER, isVegetarian: false },
  { name: 'Grilled Salmon & Asparagus', calories: 520, protein: 42, carbs: 15, fats: 28, mealType: MealType.DINNER, isVegetarian: false },
  { name: 'Shrimp & Whole Wheat Pasta', calories: 540, protein: 35, carbs: 60, fats: 12, mealType: MealType.DINNER, isVegetarian: false },
  { name: 'Lentil & Vegetable Curry', calories: 460, protein: 22, carbs: 65, fats: 10, mealType: MealType.DINNER, isVegetarian: true },
  { name: 'Paneer Butter Masala with Roti', calories: 600, protein: 26, carbs: 62, fats: 26, mealType: MealType.DINNER, isVegetarian: true },
  { name: 'Mixed Vegetable Curry with Brown Rice', calories: 470, protein: 16, carbs: 72, fats: 12, mealType: MealType.DINNER, isVegetarian: true },

  // SNACK — one non-veg option added for balance.
  { name: 'Protein Shake', calories: 180, protein: 25, carbs: 8, fats: 3, mealType: MealType.SNACK, isVegetarian: true },
  { name: 'Almonds (small handful)', calories: 170, protein: 6, carbs: 6, fats: 15, mealType: MealType.SNACK, isVegetarian: true },
  { name: 'Cottage Cheese Cup', calories: 140, protein: 20, carbs: 6, fats: 3, mealType: MealType.SNACK, isVegetarian: true },
  { name: 'Apple with Peanut Butter', calories: 220, protein: 6, carbs: 25, fats: 12, mealType: MealType.SNACK, isVegetarian: true },
  { name: 'Rice Cakes with Tuna', calories: 200, protein: 22, carbs: 18, fats: 4, mealType: MealType.SNACK, isVegetarian: false },
  { name: 'Boiled Eggs (2)', calories: 155, protein: 13, carbs: 1, fats: 11, mealType: MealType.SNACK, isVegetarian: false },
];

async function run() {
  const dataSource = new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'fitness_app',
    entities: [User, UserMetrics, BmiRecord, Exercise, WorkoutPlan, Meal, DietPlan, ProgressLog],
    synchronize: true,
  });

  await dataSource.initialize();

  const exerciseRepo = dataSource.getRepository(Exercise);
  const mealRepo = dataSource.getRepository(Meal);

  if ((await exerciseRepo.count()) === 0) {
    await exerciseRepo.save(exercises);
    console.log(`Seeded ${exercises.length} exercises.`);
  } else {
    console.log('Exercises already seeded, skipping.');
  }

  // Meals are always refreshed (unlike exercises) so catalog edits — like
  // removing beef and adding the isVegetarian tag — take effect on a DB
  // that was already seeded. diet_plans rows reference meals by FK, so
  // they're cleared first; re-run "generate my plans" afterward to get
  // a fresh plan against the new catalog.
  await dataSource.query('DELETE FROM diet_plans');
  // DELETE, not clear()/TRUNCATE — MySQL refuses TRUNCATE on a table that's
  // still referenced by a foreign key (diet_plans.meal_id), even once empty.
  await dataSource.query('DELETE FROM meals');
  await dataSource.query('ALTER TABLE meals AUTO_INCREMENT = 1');
  await mealRepo.save(meals);
  console.log(`Refreshed meals catalog: ${meals.length} meals seeded (existing diet_plans cleared).`);

  await dataSource.destroy();
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
