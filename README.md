# 🍕 ChatPizzaria

> Projeto desenvolvido durante o **Curso de Engenharia de IA**

Chatbot interativo de atendimento de pizzaria construído com **LangGraph** e **PostgreSQL**, demonstrando o uso de grafos de estado com memória persistente de conversação.

---

## Sobre o projeto

O ChatPizzaria é um atendente virtual que recebe pedidos de pizza via terminal. Ele mantém o histórico da conversa entre sessões usando o PostgreSQL como checkpointer, permitindo que o cliente continue um atendimento de onde parou.

A arquitetura é baseada em um grafo de estado simples com LangGraph, onde cada mensagem do usuário passa pelo nó de chat conectado a um LLM via OpenRouter.

```
START → chat → END
          ↑
       LLM (gpt-4o-mini via OpenRouter)
          ↑
    PostgresSaver (memória persistente)
```

---

## Tecnologias

- **[LangGraph](https://langchain-ai.github.io/langgraphjs/)** — orquestração de grafos de estado
- **[LangChain](https://js.langchain.com/)** — abstração de modelos e mensagens
- **[OpenRouter](https://openrouter.ai/)** — acesso ao modelo `gpt-4o-mini`
- **[PostgreSQL](https://www.postgresql.org/)** — persistência do histórico de conversa
- **TypeScript** — tipagem estática

---

## Cardápio

| Pizza | Preço |
|---|---|
| Calabresa | R$ 45,90 |
| Mussarela | R$ 42,50 |
| Portuguesa | R$ 49,90 |
| Frango Catupiry | R$ 52,00 |
| Quatro Queijos | R$ 55,50 |
| Margherita | R$ 44,00 |

---

## Pré-requisitos

- [Node.js](https://nodejs.org/) 20+
- [Docker](https://www.docker.com/) e Docker Compose
- Conta no [OpenRouter](https://openrouter.ai/) para obter a API key

---

## Instalação e execução

**1. Clone o repositório**
```bash
git clone https://github.com/seu-usuario/ChatPizzaria.git
cd ChatPizzaria
```

**2. Configure as variáveis de ambiente**
```bash
cp .env-example .env
# Edite o .env com sua OPENROUTER_API_KEY
```

**3. Instale as dependências**
```bash
npm install
```

**4. Suba o banco de dados**
```bash
npm run db:up
```

**5. Inicie o chat**
```bash
npm run dev
```

Para encerrar a conversa, digite `sair`.

---

## Estrutura do projeto

```
ChatPizzaria/
├── src/
│   └── index.ts          # Grafo de estado e lógica do chat
├── docker-compose.yml    # Configuração do PostgreSQL
├── package.json
├── tsconfig.json
└── .env-example          # Template de variáveis de ambiente
```

---

## Como funciona

1. Ao iniciar, o grafo recebe um `SystemMessage` com o contexto do atendente e o cardápio
2. Cada mensagem do usuário é adicionada ao estado e enviada ao LLM
3. O `PostgresSaver` persiste o estado após cada interação com um `thread_id` único
4. Na próxima execução, o histórico completo é recuperado automaticamente do banco

---

## Curso de Engenharia de IA

Este projeto faz parte do módulo de **LangGraph** do Curso de Engenharia de IA, cobrindo os conceitos de:

- Grafos de estado com `StateGraph`
- Anotações de mensagens com `MessagesAnnotation`
- Checkpointers para memória persistente
- Integração com modelos de linguagem via OpenRouter
