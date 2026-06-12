export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export type ExpenseCategory =
  | "Alimentação"
  | "Transporte"
  | "Moradia"
  | "Lazer"
  | "Saúde"
  | "Educação"
  | "Outros";

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Alimentação",
  "Transporte",
  "Moradia",
  "Lazer",
  "Saúde",
  "Educação",
  "Outros"
];

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  "Alimentação": "#F59E0B", // Amber
  "Transporte": "#3B82F6", // Blue
  "Moradia": "#EF4444", // Red
  "Lazer": "#10B981", // Emerald
  "Saúde": "#EC4899", // Pink
  "Educação": "#8B5CF6", // Purple
  "Outros": "#6B7280" // Gray
};

export const CATEGORY_ICONS: Record<ExpenseCategory, string> = {
  "Alimentação": "Utensils",
  "Transporte": "Car",
  "Moradia": "Home",
  "Lazer": "Gamepad2",
  "Saúde": "HeartPulse",
  "Educação": "GraduationCap",
  "Outros": "CircleEllipsis"
};

export interface SavingGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string; // YYYY-MM-DD
  category: string;
  notes?: string;
}

export interface MonthlyBudget {
  limit: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface FinancialSummary {
  totalExpenses: number;
  monthlyBudget: number;
  remainingBudget: number;
  budgetUsagePercent: number;
  categoryTotals: Record<ExpenseCategory, number>;
  goalsTotalTarget: number;
  goalsTotalSaved: number;
  goalsSavedPercent: number;
}
