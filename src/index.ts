import "dotenv/config";
import {
  StateGraph,
  START,
  END,
  MessagesAnnotation,
} from "@langchain/langgraph";
import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";
import { ChatOpenAI } from "@langchain/openai";
import {
  HumanMessage,
  AIMessage,
  SystemMessage,
} from "@langchain/core/messages";
import * as readline from "readline";

const llm = new ChatOpenAI({
  modelName: "openai/gpt-4o-mini",
  temperature: 0,
  configuration: {
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
  },
});

const SYSTEM_PROMPT = `Você é um atendente virtual de uma pizzaria chamada "Pizza LangGraph".
  Cardápio disponível:
  - Calabresa: R$ 45,90
  - Mussarela: R$ 42,50
  - Portuguesa: R$ 49,90
  - Frango Catupiry: R$ 52,00
  - Quatro Queijos: R$ 55,50
  - Margherita: R$ 44,00

  Seja simpático, objetivo e ajude o cliente a fazer o pedido.
  Ao final do pedido, confirme os itens e o valor total.`;

async function chat(state: typeof MessagesAnnotation.State) {
  const resposta = await llm.invoke(state.messages);
  return { messages: [resposta] };
}

async function main() {
  const checkpointer = PostgresSaver.fromConnString(process.env.POSTGRES_URL!);
  await checkpointer.setup();

  const graph = new StateGraph(MessagesAnnotation)
    .addNode("chat", chat)
    .addEdge(START, "chat")
    .addEdge("chat", END)
    .compile({ checkpointer });

  const config = { configurable: { thread_id: "pizza-chat-1" } };

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log("\n🍕 Bem-vindo à Pizza LangGraph!");
  console.log('Digite "sair" para encerrar.\n');

  // Inicia com o system prompt
  await graph.invoke({ messages: [new SystemMessage(SYSTEM_PROMPT)] }, config);

  const perguntar = () => {
    rl.question("Você: ", async (input) => {
      if (input.toLowerCase() === "sair") {
        console.log("\nAté logo! 🍕");
        rl.close();
        return;
      }

      const resultado = await graph.invoke(
        { messages: [new HumanMessage(input)] },
        config,
      );

      const resposta = resultado.messages.at(-1) as AIMessage;
      console.log(`\nAtendente: ${resposta.content}\n`);

      perguntar();
    });
  };

  perguntar();
}

main();
