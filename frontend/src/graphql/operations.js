import { gql } from '@apollo/client';

export const REGISTER = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      accessToken
      user {
        id
        name
        email
      }
    }
  }
`;

export const LOGIN = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      accessToken
      user {
        id
        name
        email
      }
    }
  }
`;

export const UPDATE_USER_METRICS = gql`
  mutation UpdateUserMetrics($input: UpdateUserMetricsInput!) {
    updateUserMetrics(input: $input) {
      id
      age
      gender
      height
      weight
      activityLevel
      goal
      experienceLevel
      dietPreference
      updatedAt
    }
  }
`;

export const GENERATE_WORKOUT_PLAN = gql`
  mutation GenerateWorkoutPlan {
    generateWorkoutPlan {
      id
      day
      muscleGroup
      sets
      reps
      exercise {
        id
        name
        equipment
        difficulty
      }
    }
  }
`;

export const GENERATE_DIET_PLAN = gql`
  mutation GenerateDietPlan {
    generateDietPlan {
      macros {
        proteinG
        carbsG
        fatsG
      }
      meals {
        id
        day
        quantity
        meal {
          id
          name
          mealType
          calories
          protein
          carbs
          fats
          isVegetarian
        }
      }
    }
  }
`;

export const LOG_PROGRESS = gql`
  mutation LogProgress($input: LogProgressInput!) {
    logProgress(input: $input) {
      id
      weight
      date
    }
  }
`;

export const GET_USER_DASHBOARD = gql`
  query GetUserDashboard {
    getUserDashboard {
      metrics {
        id
        age
        gender
        height
        weight
        activityLevel
        goal
        experienceLevel
        dietPreference
        updatedAt
      }
      latestBmi {
        bmiValue
        category
        recordedAt
      }
      bmr
      tdee
      targetCalories
      macros {
        proteinG
        carbsG
        fatsG
      }
      workoutPlan {
        id
        day
        muscleGroup
        sets
        reps
        exercise {
          name
          equipment
          difficulty
        }
      }
      dietPlan {
        id
        day
        quantity
        meal {
          name
          mealType
          calories
          protein
          carbs
          fats
          isVegetarian
        }
      }
      progress {
        id
        weight
        date
      }
    }
  }
`;

export const GET_BMI_HISTORY = gql`
  query GetBmiHistory {
    getBmiHistory {
      id
      bmiValue
      category
      recordedAt
    }
  }
`;

export const GET_EXERCISES = gql`
  query GetExercises($filter: ExerciseFilterInput) {
    getExercises(filter: $filter) {
      id
      name
      muscleGroup
      equipment
      difficulty
      instructions
    }
  }
`;

export const GET_MEALS = gql`
  query GetMeals($filter: MealFilterInput) {
    getMeals(filter: $filter) {
      id
      name
      mealType
      calories
      protein
      carbs
      fats
      isVegetarian
    }
  }
`;

export const UPDATE_ACCOUNT = gql`
  mutation UpdateAccount($input: UpdateAccountInput!) {
    updateAccount(input: $input) {
      id
      name
      email
    }
  }
`;

export const CHANGE_PASSWORD = gql`
  mutation ChangePassword($input: ChangePasswordInput!) {
    changePassword(input: $input)
  }
`;
