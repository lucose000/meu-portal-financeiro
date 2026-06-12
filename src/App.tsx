import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Wallet,
  TrendingUp,
  Plus,
  Search,
  Trash2,
  Download,
  Upload,
  Brain,
  MessageSquare,
  Settings,
  AlertTriangle,
  Calendar,
  DollarSign,
  CheckCircle2,
  Target,
  ArrowUpRight,
  Utensils,
  Car,
  Home,
  Gamepad2,
  HeartPulse,
  GraduationCap,
  CircleEllipsis,
  RefreshCw,
  Coins,
  Sparkles,
  ChevronRight,
  Check,
  X
} from "lucide-react";
import {
  Expense,
  ExpenseCategory,
  EXPENSE_CATEGORIES,
  CATEGORY_COLORS,
  SavingGoal
} from "./types";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";
import FinanceInsights from "./components/FinanceInsights";
import FinanceChat from "./components/FinanceChat";

// Default preloaded mock data for instant interaction
const DEMO_EXPENSES: Expense[] = [
  {
    id: "dem-1",
    description: "Supermercado Mensal",
    amount: 345.50,
    category: "Alimentação",
    date: "2026-06-01",
    notes: "Compra do mês básica com sacolão"
  },
  {
    id: "dem-2",
    description: "Mensalidade do Condomínio",
    amount: 450.00,
    category: "Moradia",
    date: "2026-06-03",
    notes: "Taxa ordinária com água inclusa"
  },
  {
    id: "dem-3",
    description: "Combustível Carro",
    amount: 140.00,
    category: "Transporte",
    date: "2026-06-05",
    notes: "Posto do centro"
  },
  {
    id: "dem-4",
    description: "Cinema e Jantar Fim de Semana",
    amount: 180.00,
    category: "Lazer",
    date: "2026-06-06",
    notes: "Aniversário de namoro"
  },
  {
    id: "dem-5",
    description: "Remédios de Uso Contínuo",
    amount: 85.00,
    category: "Saúde",
    date: "2026-06-08",
    notes: "Comprimidos antialérgicos"
  },
  {
    id: "dem-6",
    description: "Curso TypeScript Pro",
    amount: 199.90,
    category: "Educação",
    date: "2026-06-10",
    notes: "Especialização em front-end avançado"
  }
];

const DEMO_GOALS: SavingGoal[] = [
  {
    id: "goal-1",
    title: "Reserva de Emergência",
    targetAmount: 6000,
    currentAmount: 2500,
    targetDate: "2026-12-31",
    category: "Reserva",
    notes: "Garantir 6 meses de custos fixos essenciais"
  },
  {
    id: "goal-2",
    title: "Viagem de Férias Praia",
    targetAmount: 4000,
    currentAmount: 1800,
    targetDate: "2026-09-15",
    category: "Viagem",
    notes: "Passagens e hospedagem para o Nordeste"
  }
];

export default function App() {
  // State Initialization from LocalStorage
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem("eco_expenses");
    return saved ? JSON.parse(saved) : DEMO_EXPENSES;
  });

  const [goals, setGoals] = useState<SavingGoal[]>(() => {
    const saved = localStorage.getItem("eco_goals");
    return saved ? JSON.parse(saved) : DEMO_GOALS;
  });

  const [monthlyBudget, setMonthlyBudget] = useState<number>(() => {
    const saved = localStorage.getItem("eco_monthly_budget");
    return saved ? JSON.parse(saved) : 2500;
  });

  const [activeTab, setActiveTab] = useState<"dashboard" | "expenses" | "goals" | "ai">("dashboard");

  // Expense Form State
  const [newExpDesc, setNewExpDesc] = useState("");
  const [newExpAmount, setNewExpAmount] = useState("");
  const [newExpCategory, setNewExpCategory] = useState<ExpenseCategory>("Alimentação");
  const [newExpDate, setNewExpDate] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });
  const [newExpNotes, setNewExpNotes] = useState("");

  // Goal Form State
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalTarget, setNewGoalTarget] = useState("");
  const [newGoalCurrent, setNewGoalCurrent] = useState("");
  const [newGoalDate, setNewGoalDate] = useState(() => {
    // default target date is 6 months from now
    const d = new Date();
    d.setMonth(d.getMonth() + 6);
    return d.toISOString().split("T")[0];
  });
  const [newGoalCategory, setNewGoalCategory] = useState("Investimento");
  const [newGoalNotes, setNewGoalNotes] = useState("");

  // Saving quick allocate state
  const [activeGoalToSave, setActiveGoalToSave] = useState<string | null>(null);
  const [quickSaveAmount, setQuickSaveAmount] = useState("");

  // Search and Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");

  // Inline edit states for header metrics and target goals
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [tempBudget, setTempBudget] = useState("");

  const [isEditingExpenses, setIsEditingExpenses] = useState(false);
  const [tempExpenses, setTempExpenses] = useState("");

  const [isEditingSavedGoals, setIsEditingSavedGoals] = useState(false);
  const [tempSavedGoals, setTempSavedGoals] = useState("");

  // Handler for custom inline goals editing:
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [tempGoalTarget, setTempGoalTarget] = useState("");

  const handleSaveBudget = () => {
    const val = parseFloat(tempBudget);
    if (!isNaN(val) && val > 0) {
      setMonthlyBudget(val);
      setIsEditingBudget(false);
    }
  };

  const handleSaveExpenses = (currentTotalExpenses: number) => {
    const targetVal = parseFloat(tempExpenses);
    if (isNaN(targetVal) || targetVal < 0) {
      setIsEditingExpenses(false);
      return;
    }
    const diff = targetVal - currentTotalExpenses;
    if (diff !== 0) {
      const adjustmentExpense: Expense = {
        id: "exp-adj-" + Math.random().toString(36).substr(2, 9),
        description: diff > 0 ? "Ajuste de Despesas (+)" : "Ajuste de Despesas (-)",
        amount: parseFloat(diff.toFixed(2)),
        category: "Outros",
        date: new Date().toISOString().split("T")[0],
        notes: `Ajuste manual para recalcular despesas totais para R$ ${targetVal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`
      };
      setExpenses(prev => [adjustmentExpense, ...prev]);
    }
    setIsEditingExpenses(false);
  };

  const handleSaveSavedGoals = (currentTotalSavedGoals: number) => {
    const targetVal = parseFloat(tempSavedGoals);
    if (isNaN(targetVal) || targetVal < 0) {
      setIsEditingSavedGoals(false);
      return;
    }
    if (goals.length === 0) {
      alert("Por favor, crie pelo menos uma meta de economia na aba 'Metas' antes de realizar ajustes!");
      setIsEditingSavedGoals(false);
      return;
    }
    const diff = targetVal - currentTotalSavedGoals;
    if (diff === 0) {
      setIsEditingSavedGoals(false);
      return;
    }

    if (diff > 0) {
      const totalRemainingSpace = goals.reduce((sum, g) => sum + Math.max(0, g.targetAmount - g.currentAmount), 0);
      if (totalRemainingSpace === 0) {
        alert("Todas as suas metas já estão 100% concluídas! Para alocar mais economias, aumente o valor alvo de alguma meta.");
        setIsEditingSavedGoals(false);
        return;
      }
      setGoals(prev => 
        prev.map(g => {
          const remaining = Math.max(0, g.targetAmount - g.currentAmount);
          const share = totalRemainingSpace > 0 ? (remaining / totalRemainingSpace) * diff : 0;
          const newCurrent = parseFloat((g.currentAmount + share).toFixed(2));
          return { ...g, currentAmount: Math.min(newCurrent, g.targetAmount) };
        })
      );
    } else {
      const absDiff = Math.abs(diff);
      setGoals(prev =>
        prev.map(g => {
          const share = currentTotalSavedGoals > 0 ? (g.currentAmount / currentTotalSavedGoals) * absDiff : 0;
          const newCurrent = parseFloat(Math.max(0, g.currentAmount - share).toFixed(2));
          return { ...g, currentAmount: newCurrent };
        })
      );
    }
    setIsEditingSavedGoals(false);
  };

  const handleSaveGoalTarget = (goalId: string) => {
    const val = parseFloat(tempGoalTarget);
    if (!isNaN(val) && val > 0) {
      setGoals(prev => prev.map(item => item.id === goalId ? { ...item, targetAmount: val } : item));
      setEditingGoalId(null);
    }
  };

  // Persist State to LocalStorage on modifications
  useEffect(() => {
    localStorage.setItem("eco_expenses", JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem("eco_goals", JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem("eco_monthly_budget", JSON.stringify(monthlyBudget));
  }, [monthlyBudget]);

  // Calculations for Metrics Panel
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const limitPercent = Math.min(Math.round((totalExpenses / (monthlyBudget || 1)) * 100), 100);
  
  // High spending category calculation
  const categoryBalances = expenses.reduce((acc, current) => {
    acc[current.category] = (acc[current.category] || 0) + current.amount;
    return acc;
  }, {} as Record<ExpenseCategory, number>);

  let highestCategoryName: ExpenseCategory = "Alimentação";
  let highestCategoryVal = 0;
  Object.entries(categoryBalances).forEach(([cat, val]) => {
    if (val > highestCategoryVal) {
      highestCategoryVal = val;
      highestCategoryName = cat as ExpenseCategory;
    }
  });

  const totalTargetGoals = goals.reduce((sum, g) => sum + g.targetAmount, 0);
  const totalSavedGoals = goals.reduce((sum, g) => sum + g.currentAmount, 0);
  const goalsProgressPercent = totalTargetGoals > 0 ? Math.round((totalSavedGoals / totalTargetGoals) * 100) : 0;

  // Recharts Pie Chart Formatter
  const pieData = Object.entries(categoryBalances).map(([name, value]) => ({
    name,
    value: parseFloat(value.toFixed(2))
  }));

  // Recharts Daily Bar Chart Formatter (grouping by date)
  const expensesByDate = expenses.reduce((acc, current) => {
    const formattedDate = current.date.substring(5); // Show MM-DD only for readability
    acc[formattedDate] = (acc[formattedDate] || 0) + current.amount;
    return acc;
  }, {} as Record<string, number>);

  const barData = Object.entries(expensesByDate)
    .map(([date, amount]) => ({
      date,
      "Gasto (R$)": parseFloat(amount.toFixed(2))
    }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-10); // Display the last 10 days for cleaner look

  // Category Icon Resolver
  const getCategoryIcon = (category: ExpenseCategory) => {
    switch (category) {
      case "Alimentação":
        return <Utensils className="w-4 h-4" />;
      case "Transporte":
        return <Car className="w-4 h-4" />;
      case "Moradia":
        return <Home className="w-4 h-4" />;
      case "Lazer":
        return <Gamepad2 className="w-4 h-4" />;
      case "Saúde":
        return <HeartPulse className="w-4 h-4" />;
      case "Educação":
        return <GraduationCap className="w-4 h-4" />;
      default:
        return <CircleEllipsis className="w-4 h-4" />;
    }
  };

  // Handlers
  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpDesc.trim() || !newExpAmount || parseFloat(newExpAmount) <= 0) return;

    const newExpense: Expense = {
      id: "exp-" + Math.random().toString(36).substr(2, 9),
      description: newExpDesc.trim(),
      amount: parseFloat(newExpAmount),
      category: newExpCategory,
      date: newExpDate,
      notes: newExpNotes.trim() || undefined
    };

    setExpenses((prev) => [newExpense, ...prev]);

    // reset inputs but keep current date
    setNewExpDesc("");
    setNewExpAmount("");
    setNewExpNotes("");
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim() || !newGoalTarget || parseFloat(newGoalTarget) <= 0) return;

    const newGoal: SavingGoal = {
      id: "goal-" + Math.random().toString(36).substr(2, 9),
      title: newGoalTitle.trim(),
      targetAmount: parseFloat(newGoalTarget),
      currentAmount: newGoalCurrent ? Math.max(0, parseFloat(newGoalCurrent)) : 0,
      targetDate: newGoalDate,
      category: newGoalCategory,
      notes: newGoalNotes.trim() || undefined
    };

    setGoals((prev) => [...prev, newGoal]);

    setNewGoalTitle("");
    setNewGoalTarget("");
    setNewGoalCurrent("");
    setNewGoalNotes("");
  };

  const handleDeleteGoal = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const handleAddSavingsAmount = (goalId: string) => {
    const amount = parseFloat(quickSaveAmount);
    if (isNaN(amount) || amount <= 0) return;

    setGoals((prev) =>
      prev.map((g) => {
        if (g.id === goalId) {
          const updated = g.currentAmount + amount;
          return { ...g, currentAmount: Math.min(updated, g.targetAmount) };
        }
        return g;
      })
    );

    setActiveGoalToSave(null);
    setQuickSaveAmount("");
  };

  const loadAllMockData = () => {
    setExpenses(DEMO_EXPENSES);
    setGoals(DEMO_GOALS);
    setMonthlyBudget(2500);
  };

  const clearAllData = () => {
    if (confirm("Deseja realmente apagar todos os registros locais do seu orçamento?")) {
      setExpenses([]);
      setGoals([]);
      setMonthlyBudget(0);
    }
  };

  // CSV Export Helper
  const handleExportCSV = () => {
    const headers = "ID,Descricao,Valor,Categoria,Data,Notas\n";
    const rows = expenses
      .map((e) => `${e.id},"${e.description}",${e.amount},"${e.category}",${e.date},"${e.notes || ""}"`)
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `eco_despesas_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // File Upload JSON Import Helper
  const handleImportJSON = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        if (Array.isArray(parsed.expenses)) {
          setExpenses(parsed.expenses);
        }
        if (Array.isArray(parsed.goals)) {
          setGoals(parsed.goals);
        }
        if (typeof parsed.monthlyBudget === "number") {
          setMonthlyBudget(parsed.monthlyBudget);
        }
        alert("Dados importados com sucesso!");
      } catch (err) {
        alert("Erro ao ler o arquivo JSON de backup. Formato inválido.");
      }
    };
    reader.readAsText(file);
  };

  const handleExportJSON = () => {
    const backupObj = {
      expenses,
      goals,
      monthlyBudget
    };
    const blob = new Blob([JSON.stringify(backupObj, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `eco_financas_backup_${new Date().toISOString().split("T")[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-glass-radial text-slate-100 font-sans selection:bg-indigo-500/40 selection:text-white pb-12 transition-all">
      {/* Visual Workspace Hero Margin: minimalistic and ultra polished */}
      <header className="bg-white/5 border-b border-white/10 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Logo & Platform Info */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
              <Wallet className="w-5 h-5" id="header-wallet-icon" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">Gestor Financeiro Pessoal</h1>
              <p className="text-xs text-slate-400 font-medium">Controle Inteligente & Economia Intuitiva</p>
            </div>
          </div>

          {/* Quick Stats Summary / Budget Warning bar */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-1.5 text-right tracking-tight min-w-[155px]">
              <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">Orçamento Mensal</span>
              {isEditingBudget ? (
                <div className="flex items-center gap-1 mt-0.5 justify-end">
                  <input
                    type="number"
                    step="any"
                    value={tempBudget}
                    onChange={(e) => setTempBudget(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveBudget();
                      if (e.key === "Escape") setIsEditingBudget(false);
                    }}
                    className="w-20 bg-slate-800 border border-indigo-500/50 rounded px-1.5 py-0.5 text-xs text-white text-right font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    autoFocus
                  />
                  <button
                    onClick={handleSaveBudget}
                    className="p-0.5 hover:bg-white/10 text-emerald-400 hover:text-emerald-300 rounded cursor-pointer"
                    title="Confirmar"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setIsEditingBudget(false)}
                    className="p-0.5 hover:bg-white/10 text-rose-450 hover:text-rose-400 rounded cursor-pointer"
                    title="Cancelar"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 justify-end mt-0.5">
                  <span className="text-sm font-bold text-white">R$ {monthlyBudget.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
                  <button
                    onClick={() => {
                      setTempBudget(monthlyBudget.toString());
                      setIsEditingBudget(true);
                    }}
                    className="p-1 hover:bg-white/10 text-slate-450 hover:text-white rounded-md transition-all cursor-pointer animate-pulse-subtle"
                    title="Alterar limite mensal"
                  >
                    <Settings className="w-3.5 h-3.5 text-indigo-400" />
                  </button>
                </div>
              )}
            </div>

            <div className={`border rounded-xl px-4 py-1.5 text-right tracking-tight transition-all min-w-[155px] ${
              totalExpenses > monthlyBudget 
                ? "bg-red-500/20 border-red-500/30 text-rose-200" 
                : totalExpenses > monthlyBudget * 0.8 
                  ? "bg-amber-500/20 border-amber-500/30 text-amber-200"
                  : "bg-white/5 border border-white/10 text-white"
            }`}>
              <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">Despesa Total</span>
              {isEditingExpenses ? (
                <div className="flex items-center gap-1 mt-0.5 justify-end">
                  <input
                    type="number"
                    step="any"
                    value={tempExpenses}
                    onChange={(e) => setTempExpenses(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveExpenses(totalExpenses);
                      if (e.key === "Escape") setIsEditingExpenses(false);
                    }}
                    className="w-20 bg-slate-800 border border-indigo-500/50 rounded px-1.5 py-0.5 text-xs text-white text-right font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    autoFocus
                  />
                  <button
                    onClick={() => handleSaveExpenses(totalExpenses)}
                    className="p-0.5 hover:bg-white/10 text-emerald-400 hover:text-emerald-300 rounded cursor-pointer"
                    title="Confirmar"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setIsEditingExpenses(false)}
                    className="p-0.5 hover:bg-white/10 text-rose-450 hover:text-rose-400 rounded cursor-pointer"
                    title="Cancelar"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 justify-end mt-0.5">
                  <span className="text-sm font-bold">R$ {totalExpenses.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
                  <button
                    onClick={() => {
                      setTempExpenses(totalExpenses.toFixed(2));
                      setIsEditingExpenses(true);
                    }}
                    className="p-1 hover:bg-white/10 text-slate-450 hover:text-white rounded-md transition-all cursor-pointer animate-pulse-subtle"
                    title="Alterar despesa total"
                  >
                    <Settings className="w-3.5 h-3.5 text-indigo-400" />
                  </button>
                </div>
              )}
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-1.5 text-right tracking-tight min-w-[155px]">
              <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">Metas Salvas</span>
              {isEditingSavedGoals ? (
                <div className="flex items-center gap-1 mt-0.5 justify-end">
                  <input
                    type="number"
                    step="any"
                    value={tempSavedGoals}
                    onChange={(e) => setTempSavedGoals(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSaveSavedGoals(totalSavedGoals);
                      if (e.key === "Escape") setIsEditingSavedGoals(false);
                    }}
                    className="w-20 bg-slate-800 border border-indigo-500/50 rounded px-1.5 py-0.5 text-xs text-white text-right font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    autoFocus
                  />
                  <button
                    onClick={() => handleSaveSavedGoals(totalSavedGoals)}
                    className="p-0.5 hover:bg-white/10 text-emerald-400 hover:text-emerald-300 rounded cursor-pointer"
                    title="Confirmar"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setIsEditingSavedGoals(false)}
                    className="p-0.5 hover:bg-white/10 text-rose-450 hover:text-rose-400 rounded cursor-pointer"
                    title="Cancelar"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 justify-end mt-0.5">
                  <span className="text-sm font-bold text-emerald-400">R$ {totalSavedGoals.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
                  <button
                    onClick={() => {
                      setTempSavedGoals(totalSavedGoals.toFixed(2));
                      setIsEditingSavedGoals(true);
                    }}
                    className="p-1 hover:bg-white/10 text-slate-450 hover:text-white rounded-md transition-all cursor-pointer animate-pulse-subtle"
                    title="Alterar total economizado"
                  >
                    <Settings className="w-3.5 h-3.5 text-indigo-400" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid View Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        
        {/* Navigation Tabs bar */}
        <div className="flex items-center justify-between border-b border-white/10 mb-6 pb-px flex-wrap gap-4">
          <div className="flex space-x-6">
            {(["dashboard", "expenses", "goals", "ai"] as const).map((tab) => {
              const isActive = activeTab === tab;
              const labels = {
                dashboard: "Visão Geral",
                expenses: "Gastos Diários",
                goals: "Metas de Economia",
                ai: "Consultoria IA Gemini"
              };
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`relative pb-3 text-sm font-medium transition-all cursor-pointer ${
                    isActive ? "text-indigo-400 font-semibold" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {labels[tab]}
                  {isActive && (
                    <motion.div
                      layoutId="activeTabUnderline"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-400"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Backup Actions bar */}
          <div className="flex items-center gap-2 pb-2 mr-2">
            <button
              onClick={handleExportJSON}
              className="px-2.5 py-1.5 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-semibold rounded-lg border border-white/10 flex items-center gap-1.5 transition-all cursor-pointer"
              title="Baixar arquivo de backup"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              <span>Exportar</span>
            </button>
            <label className="px-2.5 py-1.5 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-semibold rounded-lg border border-white/10 flex items-center gap-1.5 cursor-pointer transition-all">
              <Upload className="w-3.5 h-3.5 text-indigo-400" />
              <span>Importar</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportJSON}
                className="hidden"
              />
            </label>
            <button
              onClick={loadAllMockData}
              className="px-2.5 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 hover:text-indigo-200 text-xs font-semibold rounded-lg border border-indigo-500/30 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Dados Demo</span>
            </button>
            <button
              onClick={clearAllData}
              className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-all cursor-pointer"
              title="Remover todos os registros"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Contents */}
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
              key="dashboard-tab"
            >
              {/* Alert banner if overbudget */}
              {totalExpenses > monthlyBudget && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 text-rose-200 rounded-2xl flex items-start gap-3.5 backdrop-blur-md">
                  <AlertTriangle className="w-5 h-5 shrink-0 text-red-400 mt-1" />
                  <div>
                    <h4 className="font-semibold text-sm text-red-250">Alerta de Orçamento Mensal Excedido!</h4>
                    <p className="text-xs text-rose-300 mt-1 font-medium">
                      Suas despesas totais (R$ {totalExpenses.toFixed(2)}) ultrapassaram em R$ {(totalExpenses - monthlyBudget).toFixed(2)} seu orçamento de R$ {monthlyBudget.toFixed(2)}. Reduza custos não essenciais ou ajuste seu teto com o botão de configurações no topo.
                    </p>
                  </div>
                </div>
              )}

              {/* Row 1: Metrics Panels Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-fade-in">
                
                {/* Balance Progress card */}
                <div className="balance-display p-6 flex flex-col justify-between min-h-[140px] shadow-lg">
                  <div>
                    <span className="text-[10px] text-indigo-200 block font-semibold uppercase tracking-wider">Saldo Disponível</span>
                    <h3 className="text-3xl font-bold tracking-tight text-white mt-1.5 font-display">
                      R$ {(monthlyBudget - totalExpenses).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </h3>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-[11px] text-indigo-150 mb-1.5 font-semibold">
                      <span>Uso do Orçamento</span>
                      <span>{limitPercent}%</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 rounded-full ${
                          limitPercent >= 100 
                            ? "bg-rose-500" 
                            : limitPercent >= 80 
                              ? "bg-amber-500" 
                              : "bg-emerald-500"
                        }`}
                        style={{ width: `${limitPercent}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Day record counts card */}
                <div className="glass-card p-6 shadow-xl flex flex-col justify-between min-h-[140px]">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">Total de Gastos</span>
                    <h3 className="text-3xl font-bold tracking-tight text-white mt-1.5 font-display">
                      R$ {totalExpenses.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </h3>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-300 mt-4 font-semibold border-t border-white/5 pt-2">
                    <span>Transações</span>
                    <span className="bg-white/10 px-2.5 py-0.5 rounded-full text-indigo-300 font-bold text-[11px]">
                      {expenses.length}
                    </span>
                  </div>
                </div>

                {/* Major categories spend card */}
                <div className="glass-card p-6 shadow-xl flex flex-col justify-between min-h-[140px]">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">Maior Despesa</span>
                    <h3 className="text-2xl font-bold tracking-tight text-white mt-1.5 truncate font-display">
                      {highestCategoryVal > 0 ? highestCategoryName : "Nenhuma"}
                    </h3>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-300 mt-4 border-t border-white/5 pt-2 font-semibold">
                    <span>Gasto Categoria</span>
                    <span className="text-rose-400 font-bold">
                      R$ {highestCategoryVal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                {/* Saving Goals total card */}
                <div className="glass-card p-6 shadow-xl flex flex-col justify-between min-h-[140px]">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">Processo de Metas</span>
                    <h3 className="text-3xl font-bold tracking-tight text-emerald-400 mt-1.5 font-display">
                      {goalsProgressPercent}%
                    </h3>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-[11px] text-slate-300 mb-1.5 font-semibold">
                      <span>R$ {totalSavedGoals.toLocaleString("pt-BR")} de R$ {totalTargetGoals.toLocaleString("pt-BR")}</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 transition-all duration-500 rounded-full"
                        style={{ width: `${goalsProgressPercent}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Row 2: Charts and Realtime visualization grids */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Spending by category (Donut Chart) */}
                <div className="glass-card p-6 shadow-xl lg:col-span-5 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-white">Origem de Gastos por Categoria</h3>
                    <p className="text-xs text-slate-400 mt-1">Percentual distribuído das faturas registradas</p>
                  </div>
                  
                  <div className="flex-1 min-h-[260px] flex items-center justify-center mt-4">
                    {pieData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={260}>
                        <PieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={65}
                            outerRadius={95}
                            paddingAngle={4}
                            dataKey="value"
                          >
                            {pieData.map((entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={CATEGORY_COLORS[entry.name as ExpenseCategory] || "#ccc"}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value: any) => `R$ ${parseFloat(value).toFixed(2)}`}
                            contentStyle={{ borderRadius: '12px', fontSize: '12px', background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.3)' }}
                          />
                          <Legend wrapperStyle={{ fontSize: '11px', marginTop: '10px', color: '#cbd5e1' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-center text-slate-400 text-xs py-10">
                        <Coins className="w-8 h-8 text-slate-600 mx-auto mb-2 animate-pulse" />
                        Nenhuma despesa para exibir no gráfico.
                      </div>
                    )}
                  </div>
                </div>

                {/* Timeline trends block */}
                <div className="glass-card p-6 shadow-xl lg:col-span-7 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-white">Faturamento Diário Recente</h3>
                    <p className="text-xs text-slate-400 mt-1">Evolução acumulativa dos gastos nos dias úteis anteriores</p>
                  </div>

                  <div className="flex-1 min-h-[260px] flex items-center justify-center mt-4">
                    {barData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={260}>
                        <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255, 255, 255, 0.05)" />
                          <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                          <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                          <Tooltip
                            formatter={(value: any) => `R$ ${value}`}
                            contentStyle={{ borderRadius: '12px', fontSize: '12px', background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.3)' }}
                          />
                          <Bar dataKey="Gasto (R$)" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={40} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-center text-slate-400 text-xs py-10">
                        <Calendar className="w-8 h-8 text-slate-600 mx-auto mb-2 animate-pulse" />
                        Nenhuma evolução para exibir. Adicione compras nos dias anteriores.
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Row 3: Live Goals allocation lists & Mini input block */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Modern active goals quick tracking */}
                <div className="glass-card p-6 shadow-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-semibold text-white">Progresso das Metas</h3>
                      <p className="text-xs text-slate-400 mt-1">Planejamento e alocação ativa</p>
                    </div>
                    <button
                      onClick={() => setActiveTab("goals")}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <span>Ver todas</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                    {goals.length > 0 ? (
                      goals.map((g) => {
                        const percent = Math.min(Math.round((g.currentAmount / g.targetAmount) * 100), 100);
                        const daysLeft = Math.max(
                          0,
                          Math.ceil((new Date(g.targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                        );

                        return (
                          <div key={g.id} className="border border-white/10 p-4 rounded-xl space-y-3 bg-white/[0.02] hover:bg-white/[0.04] transition-all">
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="font-semibold text-white text-sm">{g.title}</h4>
                                <span className="text-[10px] bg-white/10 text-indigo-200 font-bold px-2 py-0.5 rounded-md uppercase mt-1 inline-block">
                                  {g.category}
                                </span>
                              </div>
                              <span className="text-xs text-slate-400 font-semibold">{daysLeft} dias restantes</span>
                            </div>

                            {/* Progress bar container */}
                            <div className="space-y-1.5">
                              <div className="flex justify-between text-xs font-semibold">
                                <span className="text-slate-350">R$ {g.currentAmount.toLocaleString("pt-BR")} de R$ {g.targetAmount.toLocaleString("pt-BR")}</span>
                                <span className="text-emerald-400">{percent}%</span>
                              </div>
                              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-300"
                                  style={{ width: `${percent}%` }}
                                ></div>
                              </div>
                            </div>

                            {/* Quick Save allocator */}
                            <div className="flex justify-end pt-1">
                              {activeGoalToSave === g.id ? (
                                <div className="flex items-center gap-2 w-full max-w-[240px]">
                                  <input
                                    type="number"
                                    placeholder="R$ Valor"
                                    value={quickSaveAmount}
                                    onChange={(e) => setQuickSaveAmount(e.target.value)}
                                    className="glass-input text-xs py-1.5 px-3 w-full rounded-lg font-bold"
                                    id={`quick-save-${g.id}`}
                                  />
                                  <button
                                    onClick={() => handleAddSavingsAmount(g.id)}
                                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3 py-1.5 rounded-lg font-semibold cursor-pointer transition-colors"
                                  >
                                    Salvar
                                  </button>
                                  <button
                                    onClick={() => {
                                      setActiveGoalToSave(null);
                                      setQuickSaveAmount("");
                                    }}
                                    className="text-slate-400 hover:text-slate-300 text-xs px-1"
                                  >
                                    Cancelar
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setActiveGoalToSave(g.id)}
                                  className="flex items-center gap-1.5 hover:bg-white/10 text-indigo-300 text-[11px] font-bold py-1 px-2.5 rounded-lg border border-indigo-500/30 transition-all cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>Economizar</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center text-slate-400 text-xs py-8 border border-dashed border-white/10 rounded-xl">
                        Nenhuma meta cadastrada. Defina objetivos para economizar.
                      </div>
                    )}
                  </div>
                </div>

                {/* Quick Expense logger Card */}
                <div className="glass-card p-6 shadow-xl flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-white">Registro Rápido de Compra</h3>
                    <p className="text-xs text-slate-400 mt-1">Insira uma despesa do seu dia de forma instantânea</p>
                  </div>

                  <form onSubmit={handleAddExpense} className="space-y-4 mt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400 font-semibold">Descrição</label>
                        <input
                          type="text"
                          required
                          placeholder="Ex: Padaria, Almoço..."
                          value={newExpDesc}
                          onChange={(e) => setNewExpDesc(e.target.value)}
                          className="glass-input text-xs font-medium py-2.5 px-3 rounded-lg w-full transition-all focus:ring-1 focus:ring-indigo-500/50"
                          id="quick-desc-input"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400 font-semibold">Valor (R$)</label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          placeholder="Ex: 24.90"
                          value={newExpAmount}
                          onChange={(e) => setNewExpAmount(e.target.value)}
                          className="glass-input text-xs font-bold py-2.5 px-3 rounded-lg w-full transition-all focus:ring-1 focus:ring-indigo-500/50"
                          id="quick-amount-input"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400 font-semibold">Categoria</label>
                        <select
                          value={newExpCategory}
                          onChange={(e) => setNewExpCategory(e.target.value as ExpenseCategory)}
                          className="glass-input text-xs font-semibold py-2.5 px-3 rounded-lg w-full transition-all cursor-pointer focus:ring-1 focus:ring-indigo-500/50 [&_option]:text-slate-805 [&_option]:bg-slate-900"
                        >
                          {EXPENSE_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400 font-semibold">Data</label>
                        <input
                          type="date"
                          value={newExpDate}
                          onChange={(e) => setNewExpDate(e.target.value)}
                          className="glass-input text-xs font-semibold py-2.5 px-3 rounded-lg w-full transition-all cursor-pointer focus:ring-1 focus:ring-indigo-500/50 [&_option]:text-slate-850"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 mt-2 transition-all cursor-pointer shadow-lg shadow-indigo-500/20"
                      id="btn-quick-submit"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Adicionar Despesa</span>
                    </button>
                  </form>
                </div>

              </div>

            </motion.div>
          )}

          {activeTab === "expenses" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
              key="expenses-tab"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Addition Form Column */}
                <div className="lg:col-span-4 glass-card p-6 shadow-xl h-fit space-y-4">
                  <div>
                    <h3 className="text-base font-semibold text-white">Cadastrar Despesa</h3>
                    <p className="text-xs text-slate-400 mt-1">Gaste de forma consciente mapeando suas faturas</p>
                  </div>

                  <form onSubmit={handleAddExpense} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-400 font-semibold">Descrição do Gasto</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Almoço self-service"
                        value={newExpDesc}
                        onChange={(e) => setNewExpDesc(e.target.value)}
                        className="glass-input text-slate-100 text-xs font-semibold py-2.5 px-3 rounded-lg w-full focus:ring-1 focus:ring-indigo-500/50"
                        id="form-exp-desc"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-400 font-semibold">Preço / Valor (R$)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        placeholder="0.00"
                        value={newExpAmount}
                        onChange={(e) => setNewExpAmount(e.target.value)}
                        className="glass-input text-slate-100 text-xs font-bold py-2.5 px-3 rounded-lg w-full focus:ring-1 focus:ring-indigo-500/50"
                        id="form-exp-amount"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-400 font-semibold">Categoria Principal</label>
                      <select
                        value={newExpCategory}
                        onChange={(e) => setNewExpCategory(e.target.value as ExpenseCategory)}
                        className="glass-input text-slate-100 text-xs font-semibold py-2.5 px-3 rounded-lg w-full cursor-pointer focus:ring-1 focus:ring-indigo-500/50 [&_option]:text-slate-805 [&_option]:bg-slate-900"
                      >
                        {EXPENSE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-400 font-semibold">Data da Transação</label>
                      <input
                        type="date"
                        value={newExpDate}
                        onChange={(e) => setNewExpDate(e.target.value)}
                        className="glass-input text-slate-100 text-xs font-semibold py-2.5 px-3 rounded-lg w-full cursor-pointer focus:ring-1 focus:ring-indigo-500/50 [&_option]:text-slate-850"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-400 font-semibold">Especificações / Notas adicionais</label>
                      <textarea
                        placeholder="Ex: Pago com dinheiro físico, dividir com amigo..."
                        value={newExpNotes}
                        onChange={(e) => setNewExpNotes(e.target.value)}
                        className="glass-input text-slate-100 text-xs py-2 px-3 rounded-lg w-full h-20 resize-none font-medium focus:ring-1 focus:ring-indigo-500/50"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-indigo-500/20"
                      id="btn-expense-add"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Cadastrar Registro</span>
                    </button>
                  </form>
                </div>

                {/* Database logs table Column */}
                <div className="lg:col-span-8 glass-card p-6 shadow-xl flex flex-col justify-between">
                  <div className="space-y-4">
                    {/* Filter bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-base font-semibold text-white font-sans">Histórico de Gastos</h3>
                        <p className="text-xs text-slate-400 mt-1">Busque despesas por descrição ou filtre categorias</p>
                      </div>

                      <div className="flex items-center gap-2.5">
                        {/* Search Input */}
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            placeholder="Buscar gastos..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-white/5 border border-white/10 text-white placeholder-slate-400 text-xs py-2 pl-9 pr-4 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-indigo-500/55 transition-all font-medium"
                            id="search-exp-field"
                          />
                        </div>

                        {/* Category filter option */}
                        <select
                          value={categoryFilter}
                          onChange={(e) => setCategoryFilter(e.target.value)}
                          className="bg-white/5 border border-white/10 text-slate-200 text-xs py-2 px-3 rounded-xl focus:outline-hidden cursor-pointer font-medium focus:ring-1 focus:ring-indigo-500/55 [&_option]:text-slate-805 [&_option]:bg-slate-900"
                        >
                          <option value="All">Todas Categorias</option>
                          {EXPENSE_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Desktop logs lists/table */}
                    <div className="overflow-x-auto border border-white/5 rounded-xl">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-white/5 border-b border-white/10 text-[10px] text-slate-355 uppercase tracking-wider font-bold">
                            <th className="py-3 px-4 text-slate-300">Consumidor/Data</th>
                            <th className="py-3 px-4 text-slate-300">Descrição</th>
                            <th className="py-3 px-1 text-slate-300">Categoria</th>
                            <th className="py-3 px-4 text-right text-slate-300">Preço</th>
                            <th className="py-2.5 px-4 text-center text-slate-300">Ação</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-xs text-slate-300 font-medium">
                          {expenses
                            .filter((exp) => {
                              const matchSearch = exp.description.toLowerCase().includes(searchTerm.toLowerCase());
                              const matchCat = categoryFilter === "All" || exp.category === categoryFilter;
                              return matchSearch && matchCat;
                            })
                            .map((exp) => (
                              <tr key={exp.id} className="hover:bg-white/5 transition-colors group">
                                <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">
                                  {exp.date}
                                </td>
                                <td className="py-3.5 px-4">
                                  <div className="font-semibold text-white">{exp.description}</div>
                                  {exp.notes && <div className="text-[10px] text-slate-400 font-normal mt-0.5 max-w-sm truncate">{exp.notes}</div>}
                                </td>
                                <td className="py-3.5 px-1">
                                  <span
                                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white uppercase shadow-3xs"
                                    style={{ backgroundColor: CATEGORY_COLORS[exp.category] }}
                                  >
                                    {getCategoryIcon(exp.category)}
                                    {exp.category}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-right font-bold text-indigo-200">
                                  R$ {exp.amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                                </td>
                                <td className="py-3.5 px-4 text-center">
                                  <button
                                    onClick={() => handleDeleteExpense(exp.id)}
                                    className="p-1 hover:bg-white/10 text-slate-450 hover:text-rose-400 rounded-md transition-all opacity-100 sm:opacity-0 group-hover:opacity-100 cursor-pointer"
                                    title="Remover transação"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          {expenses.length === 0 && (
                            <tr>
                              <td colSpan={5} className="py-12 text-center text-slate-400 text-xs">
                                Nenhuma despesa para exibir. Adicione registros de despesa.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Actions summary bottom */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-t border-white/5 pt-4 mt-6 text-xs text-slate-400 gap-4 font-semibold">
                    <span>Descalce total da pesquisa corrente</span>
                    <button
                      onClick={handleExportCSV}
                      disabled={expenses.length === 0}
                      className="px-3 py-1.5 hover:bg-white/10 text-slate-300 hover:text-white font-semibold border border-white/15 rounded-lg flex items-center gap-1.5 mr-1 cursor-pointer transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Exportar como CSV</span>
                    </button>
                  </div>

                </div>

              </div>
            </motion.div>
          )}

          {activeTab === "goals" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
              key="goals-tab"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Addition Form For goals */}
                <div className="lg:col-span-4 glass-card p-6 shadow-xl h-fit space-y-4">
                  <div>
                    <h3 className="text-base font-semibold text-white">Nova Meta de Economia</h3>
                    <p className="text-xs text-slate-400 mt-1">Gere metas estruturadas com prazos de conclusão</p>
                  </div>

                  <form onSubmit={handleAddGoal} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-400 font-semibold">Título / Finalidade da Meta</label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Reserva de Emergência, Comprar Laptop"
                        value={newGoalTitle}
                        onChange={(e) => setNewGoalTitle(e.target.value)}
                        className="glass-input text-slate-100 text-xs font-semibold py-2.5 px-3 rounded-lg w-full focus:ring-1 focus:ring-indigo-500/50"
                        id="form-goal-desc"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400 font-semibold">Valor Alvo (R$)</label>
                        <input
                          type="number"
                          required
                          placeholder="Ex: 5000"
                          value={newGoalTarget}
                          onChange={(e) => setNewGoalTarget(e.target.value)}
                          className="glass-input text-slate-100 text-xs font-bold py-2.5 px-3 rounded-lg w-full focus:ring-1 focus:ring-indigo-500/50"
                          id="form-goal-target"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400 font-semibold">Já guardado (R$)</label>
                        <input
                          type="number"
                          placeholder="Ex: 500"
                          value={newGoalCurrent}
                          onChange={(e) => setNewGoalCurrent(e.target.value)}
                          className="glass-input text-slate-100 text-xs font-bold py-2.5 px-3 rounded-lg w-full focus:ring-1 focus:ring-indigo-500/50"
                          id="form-goal-current"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400 font-semibold">Categoria da Meta</label>
                        <select
                          value={newGoalCategory}
                          onChange={(e) => setNewGoalCategory(e.target.value)}
                          className="glass-input text-slate-100 text-xs font-semibold py-2.5 px-3 rounded-lg w-full cursor-pointer focus:ring-1 focus:ring-indigo-500/50 [&_option]:text-slate-805 [&_option]:bg-slate-900"
                        >
                          <option value="Reserva">Reserva Financeira</option>
                          <option value="Viagem">Viagem / Turismo</option>
                          <option value="Tecnologia">Tecnologia / Eletrônico</option>
                          <option value="Moradia">Imóvel / Reforma</option>
                          <option value="Veículo">Carro / Moto</option>
                          <option value="Outros">Outras Metas</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-400 font-semibold">Prazo Final / Limite</label>
                        <input
                          type="date"
                          value={newGoalDate}
                          onChange={(e) => setNewGoalDate(e.target.value)}
                          className="glass-input text-slate-100 text-xs font-semibold py-2.5 px-3 rounded-lg w-full cursor-pointer focus:ring-1 focus:ring-indigo-500/50 [&_option]:text-slate-850"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs text-slate-400 font-semibold">Notas / Observação opcional</label>
                      <textarea
                        placeholder="Ex: Detalhe sobre onde aplicar esse dinheiro (CDB, Poupança...)"
                        value={newGoalNotes}
                        onChange={(e) => setNewGoalNotes(e.target.value)}
                        className="glass-input text-slate-100 text-xs py-2 px-3 rounded-lg w-full h-20 resize-none font-medium focus:ring-1 focus:ring-indigo-500/50"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-indigo-500/20"
                      id="btn-goal-add"
                    >
                      <Target className="w-4 h-4" />
                      <span>Cadastrar Nova Meta</span>
                    </button>
                  </form>
                </div>

                {/* Database logs list for goals */}
                <div className="lg:col-span-8 space-y-6">
                  {goals.map((g) => {
                    const percent = Math.min(Math.round((g.currentAmount / g.targetAmount) * 100), 100);
                    const remainingMoney = g.targetAmount - g.currentAmount;
                    const daysLeft = Math.max(
                      0,
                      Math.ceil((new Date(g.targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                    );

                    // Estimation to reach target
                    const monthlyRecommended = daysLeft > 30 ? (remainingMoney / (daysLeft / 30.4)) : remainingMoney;

                    return (
                      <div key={g.id} className="glass-card p-6 shadow-xl hover:border-white/15 transition-all space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-white text-base">{g.title}</h3>
                              <span className="bg-emerald-500/10 text-emerald-300 font-bold px-2 py-0.5 rounded-md text-[10px] uppercase border border-emerald-500/20">
                                {g.category}
                              </span>
                            </div>
                            <span className="text-xs text-slate-400 block font-semibold">Prazo Limite: {g.targetDate} ({daysLeft} dias restantes)</span>
                            {g.notes && <p className="text-slate-300 text-xs font-medium mt-1.5">{g.notes}</p>}
                          </div>

                          <div className="flex items-center gap-2">
                            {editingGoalId === g.id ? (
                              <div className="flex items-center gap-1">
                                <input
                                  type="number"
                                  step="any"
                                  value={tempGoalTarget}
                                  onChange={(e) => setTempGoalTarget(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") handleSaveGoalTarget(g.id);
                                    if (e.key === "Escape") setEditingGoalId(null);
                                  }}
                                  className="w-16 bg-slate-800 border border-indigo-500/50 rounded px-1.5 py-0.5 text-xs text-white text-right font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                  autoFocus
                                />
                                <button
                                  onClick={() => handleSaveGoalTarget(g.id)}
                                  className="p-1 hover:bg-white/10 text-emerald-400 hover:text-emerald-300 rounded cursor-pointer"
                                  title="Confirmar"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setEditingGoalId(null)}
                                  className="p-1 hover:bg-white/10 text-rose-455 hover:text-rose-400 rounded cursor-pointer"
                                  title="Cancelar"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setTempGoalTarget(g.targetAmount.toString());
                                  setEditingGoalId(g.id);
                                }}
                                className="px-2 py-1 hover:bg-white/10 text-slate-300 hover:text-white rounded-md text-xs font-semibold border border-white/10 transition-colors cursor-pointer"
                                title="Configurar Alvo"
                              >
                                Ajustar Alvo
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteGoal(g.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-455 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                              title="Remover meta do planejador"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Progress Tracker representation bar */}
                        <div className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-3">
                          <div className="flex justify-between items-center text-xs text-slate-350 font-semibold">
                            <span>Quantidade Economizada: <strong className="text-white">R$ {g.currentAmount}</strong></span>
                            <span>Percentual: <strong className="text-emerald-400">{percent}%</strong></span>
                          </div>
                          
                          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                              style={{ width: `${percent}%` }}
                            ></div>
                          </div>

                          <div className="flex justify-between items-center text-[11px] text-slate-400 mt-2 font-medium">
                            <span>Total Restante: <strong className="text-indigo-200">R$ {remainingMoney.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</strong></span>
                            {remainingMoney > 0 && daysLeft > 0 ? (
                              <span>Recomendamos economizar: <strong className="text-indigo-300 font-extrabold">R$ {monthlyRecommended.toFixed(2)} / mês</strong></span>
                            ) : (
                              <span className="text-emerald-400 font-black flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Meta Completa! Parabéns!
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Allocate Actions bottom inside targets */}
                        <div className="flex items-center justify-end gap-2.5">
                          {activeGoalToSave === g.id ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                placeholder="Valor em R$"
                                value={quickSaveAmount}
                                onChange={(e) => setQuickSaveAmount(e.target.value)}
                                className="glass-input text-xs py-2 px-3 w-36 font-bold"
                                id={`goal-allocate-${g.id}`}
                              />
                              <button
                                onClick={() => handleAddSavingsAmount(g.id)}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-4 py-2 rounded-xl font-bold cursor-pointer transition-colors"
                              >
                                Adicionar
                              </button>
                              <button
                                onClick={() => {
                                  setActiveGoalToSave(null);
                                  setQuickSaveAmount("");
                                }}
                                className="text-slate-400 hover:text-slate-300 text-xs px-2"
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setActiveGoalToSave(g.id);
                                setQuickSaveAmount("");
                              }}
                              className="flex items-center gap-1.5 bg-emerald-650 hover:bg-emerald-600 text-white py-2 px-4 shadow-lg shadow-emerald-500/10 rounded-xl font-bold text-xs transition-all cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                              <span>Alocar Economias</span>
                            </button>
                          )}
                        </div>

                      </div>
                    );
                  })}
                  {goals.length === 0 && (
                    <div className="glass-card p-12 text-center text-slate-400 text-xs shadow-xl">
                      Não há metas registradas para planejar. Use o menu lateral para inserir.
                    </div>
                  )}
                </div>

              </div>
            </motion.div>
          )}

          {activeTab === "ai" && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
              key="ai-tab"
            >
              {/* Context notification about AI integration */}
              <div className="bg-gradient-to-r from-emerald-500/10 to-indigo-500/10 border border-white/10 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 backdrop-blur-md">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2 font-display">
                    <Sparkles className="w-5 h-5 text-indigo-400" />
                    Consultoria de IA integrada pelo Gemini da Google 3.5
                  </h3>
                  <p className="text-xs text-slate-300 mt-1.5 max-w-2xl font-medium">
                    Nossa IA lê de forma privada suas despesas cadastradas e metas para sugerir caminhos matemáticos e estratégias de corte reais. Sem dados expostos, com máxima agilidade nas tomadas de decisões financeiras.
                  </p>
                </div>
                <div className="text-[11px] font-bold text-slate-300 bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg whitespace-nowrap">
                  Chave API autêntica via Secrets
                </div>
              </div>

              {/* Insights and Chat side-by-side or stacked */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <FinanceInsights
                  expenses={expenses}
                  goals={goals}
                  monthlyBudget={monthlyBudget}
                />
                <FinanceChat
                  expenses={expenses}
                  goals={goals}
                  monthlyBudget={monthlyBudget}
                />
              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </main>
    </div>
  );
}
