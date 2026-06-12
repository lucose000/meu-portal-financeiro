import React, { useState } from "react";
import Markdown from "react-markdown";
import { Sparkles, Brain, AlertTriangle, RefreshCw, CheckCircle2 } from "lucide-react";
import { Expense, SavingGoal } from "../types";

interface FinanceInsightsProps {
  expenses: Expense[];
  goals: SavingGoal[];
  monthlyBudget: number;
}

export default function FinanceInsights({ expenses, goals, monthlyBudget }: FinanceInsightsProps) {
  const [insight, setInsight] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const fetchInsights = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/ai-insights", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          expenses,
          goals,
          monthlyBudget,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setInsight(data.markdown);
      } else {
        setError(data.error || "Ocorreu um erro ao obter conselhos financeiros.");
        if (data.markdown) {
          setInsight(data.markdown);
        }
      }
    } catch (err: any) {
      console.error(err);
      setError("Não foi possível conectar ao servidor de IA.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="finance-insights-section" className="glass-card p-6 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold text-white flex items-center gap-2 font-display">
            <Brain className="w-5 h-5 text-indigo-400" id="insights-brain-icon" />
            Análise Inteligente por IA
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Receba um diagnóstico completo sobre suas despesas diárias e estratégias personalizadas de economia.
          </p>
        </div>
        <button
          onClick={fetchInsights}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-650 hover:bg-indigo-600 disabled:bg-indigo-800 text-white font-medium rounded-xl text-sm transition-all shadow-lg shadow-indigo-500/10 shrink-0 cursor-pointer"
          id="btn-generate-insights"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Gerando Análise...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>{insight ? "Atualizar Análise" : "Gerar Relatório de IA"}</span>
            </>
          )}
        </button>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-white/[0.02] rounded-xl border border-dashed border-white/10">
          <div className="relative mb-4">
            <Sparkles className="w-10 h-10 text-indigo-400 animate-bounce" />
            <div className="absolute top-0 left-0 w-10 h-10 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
          </div>
          <p className="font-semibold text-indigo-200 animate-pulse">O Gemini está analisando seus dados...</p>
          <p className="text-xs text-slate-400 mt-2 max-w-sm">
            Nossa Inteligência Artificial está calculando percentuais de despesas e montando um guia para suas metas de economia.
          </p>
        </div>
      )}

      {error && !insight && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-200 rounded-xl flex items-start gap-3 text-sm backdrop-blur-md">
          <AlertTriangle className="w-5 h-5 shrink-0 text-amber-400" />
          <div>
            <p className="font-semibold text-amber-300">Aviso sobre o Relatório</p>
            <p className="mt-1 text-xs text-slate-300">{error}</p>
          </div>
        </div>
      )}

      {!loading && !insight && !error && (
        <div className="flex flex-col items-center justify-center py-10 px-4 text-center border border-dashed border-white/10 rounded-xl bg-white/[0.02]">
          <Sparkles className="w-8 h-8 text-indigo-400 mb-3 animate-pulse" />
          <h4 className="font-medium text-white">Relatório de IA não solicitado</h4>
          <p className="text-slate-400 text-xs mt-1 max-w-md">
            Clique no botão acima para enviar suas receitas, despesas cadastradas e metas de economia de forma privada e segura para receber o diagnóstico definitivo de orçamento.
          </p>
        </div>
      )}

      {insight && (
        <div className="relative">
          {error && (
            <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/20 text-amber-200 rounded-lg text-xs flex items-center gap-2 backdrop-blur-sm">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Chave de API não localizada - Exibindo relatório explicativo padrão.</span>
            </div>
          )}

          <div className="p-6 bg-white/[0.03] rounded-xl border border-white/5 text-slate-200 max-w-none transition-all">
            <div className="mb-4 flex items-center gap-2 text-emerald-300 bg-emerald-500/10 px-3 py-1.5 rounded-lg text-xs font-semibold w-fit">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Diagnóstico Gerado Dinamicamente pelo Gemini 3.5</span>
            </div>
            <div className="markdown-body">
              <Markdown>{insight}</Markdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
