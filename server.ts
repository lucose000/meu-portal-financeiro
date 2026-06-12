import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

// Ensure the Gemini API customer key is accessible
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API to generate dynamic financial insights based on state
  app.post("/api/ai-insights", async (req: Request, res: Response) => {
    try {
      const { expenses = [], goals = [], monthlyBudget = 0 } = req.body;

      if (!process.env.GEMINI_API_KEY) {
        return res.status(200).json({
          success: false,
          error: "API Key do Gemini não configurada nas variáveis de ambiente.",
          markdown: "### ⚠️ Chave API Não Configurada\n\nPor favor, insira a chave do seu `GEMINI_API_KEY` nas configurações ou secrets da plataforma para usar a inteligência artificial.",
        });
      }

      // Format current status to help the prompt context
      const totalExpenses = expenses.reduce((sum: number, exp: any) => sum + (exp.amount || 0), 0);
      const expensesByCategory = expenses.reduce((acc: any, exp: any) => {
        acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
        return acc;
      }, {});

      const expensesPromptText = expenses.length > 0
        ? expenses.map((e: any) => `- ${e.date}: ${e.description} (${e.category}) - R$ ${e.amount.toFixed(2)}`).join("\n")
        : "Nenhuma despesa registrada ainda.";

      const goalsPromptText = goals.length > 0
        ? goals.map((g: any) => `- ${g.title} (${g.category}): Alvo R$ ${g.targetAmount.toFixed(2)}, Já economizado: R$ ${g.currentAmount.toFixed(2)}, Data Limite: ${g.targetDate}`).join("\n")
        : "Nenhuma meta de economia registrada ainda.";

      const prompt = `Você é um Consultor Financeiro Inteligente altamente empático, didático e estratégico.
Analise a saúde financeira deste usuário com base em seus dados atuais abaixo e monte um relatório super intuitivo, motivador e acionável em português (com formatação Markdown bonita, listas claras, negrito para destacar e emojis apropriados).

DADOS DO USUÁRIO:
- Limite de Orçamento Mensal Definido: ${monthlyBudget > 0 ? `R$ ${monthlyBudget.toFixed(2)}` : "Não definido pelo usuário"}
- Total de Gastos Atuais: R$ ${totalExpenses.toFixed(2)}
- Gastos por Categoria:
${Object.entries(expensesByCategory).map(([cat, val]) => `  * ${cat}: R$ ${(val as number).toFixed(2)}`).join("\n")}

HISTÓRICO RECENTE DE DESPESAS:
${expensesPromptText}

METAS DE ECONOMIA DO USUÁRIO:
${goalsPromptText}

INSTRUÇÕES PARA O RELATÓRIO:
1. **Diagnóstico Rápido**: Avalie o nível do orçamento (se excedeu ou está confortável). Destaque qual categoria consome mais dinheiro. Use metáforas simples ou termos amigáveis.
2. **Recomendações Práticas**: Forneça de 2 a 3 sugestões de economia hiper-específicas, focando em formas simples de reduzir os gastos nas categorias críticas (alimentação, lazer, etc.).
3. **Plano de Viabilização das Metas**: Se houver metas de economia cadastrais, mostre se o ritmo atual é realista e calcule o valor mensal recomendado de economia para o usuário realizar as principais metas. Se não houver metas, explique como definir uma meta pode ajudá-lo.
4. Mantenha um tom profissional, amigável, acolhedor e focado em soluções práticas.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      res.json({
        success: true,
        markdown: response.text,
      });
    } catch (error: any) {
      console.error("Erro ao gerar insights por IA:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Erro desconhecido",
        markdown: "### ❌ Erro ao Conectar com a IA\n\nHouve um problema interno ao solicitar insights ao Gemini da Google. Verifique o console ou tente novamente mais tarde.",
      });
    }
  });

  // Action to chat with the Gemini financial bot with persistent history
  app.post("/api/ai-chat", async (req: Request, res: Response) => {
    try {
      const { messages = [], expenses = [], goals = [], monthlyBudget = 0 } = req.body;

      if (!process.env.GEMINI_API_KEY) {
        return res.status(200).json({
          success: false,
          error: "API Key não configurada.",
          text: "Olá! Desculpe, mas a chave `GEMINI_API_KEY` não está configurada neste ambiente. Sem ela, nosso consultor inteligente não pode responder por completo. Adicione a chave secreta nas configurações do AI Studio!",
        });
      }

      const totalExpenses = expenses.reduce((sum: number, exp: any) => sum + (exp.amount || 0), 0);
      const expensesByCategory = expenses.reduce((acc: any, exp: any) => {
        acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
        return acc;
      }, {});

      const expensesContext = expenses.length > 0
        ? expenses.map((e: any) => `${e.date} | ${e.description} (${e.category}): R$${e.amount.toFixed(2)}`).join(", ")
        : "Nenhum gasto registrado";

      const goalsContext = goals.length > 0
        ? goals.map((g: any) => `${g.title} (${g.category}) -> Meta R$${g.targetAmount.toFixed(2)}, Salvo: R$${g.currentAmount.toFixed(2)}, Data-Limite: ${g.targetDate}`).join(", ")
        : "Nenhuma meta de economia";

      const systemInstruction = `Você é o "EcoBot", um Consultor Financeiro Inteligente amigo e conselheiro exclusivo.
Seu objetivo é responder a perguntas do usuário sobre suas finanças com dicas claras, números precisos baseados na realidade e um linguajar acolhedor (Português do Brasil).

CONTEXTO FINANCEIRO ATUAL DO USUÁRIO:
- Limite de Orçamento: R$ ${monthlyBudget.toFixed(2)} (orçamento mensal)
- Total de Gastos: R$ ${totalExpenses.toFixed(2)} (gasto total cadastrado)
- Distribuição de Gastos por Categoria: ${JSON.stringify(expensesByCategory)}
- Histórico de despesas: [${expensesContext}]
- Metas cadastradas: [${goalsContext}]

Regras de Conduta:
- Se o usuário perguntar por planos de corte, sugira cálculos matemáticos simples baseados nos gastos que ele realmente cadastrou!
- Faça projeções realistas se ele economizar certos valores por semana/mês.
- Nunca sugira investimentos de altíssimo risco; priorize reserva de emergência, Tesouro Direto, Poupança ou CDB de liquidez diária de forma simples.
- Responda brevemente e com formatação rica do Markdown (máximo 2-3 parágrafos curtos por resposta para manter a leitura agradável no chat).`;

      // Formulate chat structure for SDK
      // The latest user query:
      const latestMessage = messages[messages.length - 1]?.text || "";
      
      // Let's pass the discussion to Gemini using ai.models.generateContent
      // To provide proper context and history in single-turn prompts (or light chats),
      // we can compile the conversation into the prompt.
      let chatHistoryText = "";
      if (messages.length > 1) {
        chatHistoryText = "HISTÓRICO DA CONVERSA:\n" + messages.slice(0, -1).map((m: any) => `${m.role === 'user' ? 'Usuário' : 'EcoBot'}: ${m.text}`).join("\n");
      }

      const compositePrompt = `${systemInstruction}

${chatHistoryText}

Pergunta Atual do Usuário: "${latestMessage}"

Responda diretamente ao usuário mantendo a formatação amigável das regras de conduta.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: compositePrompt,
      });

      res.json({
        success: true,
        text: response.text,
      });
    } catch (error: any) {
      console.error("Erro no chat por IA:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Erro desconhecido",
        text: "Desculpe, ocorreu um pequeno erro ao enviar sua mensagem para o nosso consultor de IA. Tente novamente em alguns segundos!",
      });
    }
  });

  // Serve static assets in production, otherwise Vite middlewares
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
