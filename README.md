# Brev.ly

Encurtador de links full-stack com contagem de acessos em tempo real, paginação infinita e exportação em CSV.

<img width="1916" height="908" alt="image" src="https://github.com/user-attachments/assets/d175a7a3-404f-4140-b44f-f457fc4dd608" />

## Estrutura do repositório

- `web/` — Aplicação React (Vite, TypeScript, Tailwind CSS, TanStack Query, React Hook Form + Zod)
- `api/` — API REST em Fastify (TypeScript, Drizzle ORM, PostgreSQL, Zod, Cloudflare R2)

## Funcionalidades

- Criação de links curtos com validação de formato e prevenção de duplicidade
- Redirecionamento automático com atualização de acessos entre abas via `BroadcastChannel`
- Listagem com busca local, rolagem infinita (`IntersectionObserver`) e exclusão confirmada
- Exportação da base de links para CSV armazenado no Cloudflare R2
- Tema claro e escuro com atalho de teclado (`D`)
- Documentação OpenAPI disponível em `/docs`

## Como rodar localmente

### API (`api/`)

1. Copie `.env.example` para `.env` e configure `DATABASE_URL` e as variáveis do R2 (se for usar exportação CSV).
2. Suba o banco com `docker compose up -d`.
3. Instale as dependências e rode as migrations:

```bash
cd api
npm install
npm run db:migrate
npm run dev
```

### Front-end (`web/`)

1. Copie `.env.example` para `.env` e ajuste `VITE_BACKEND_URL` / `VITE_FRONTEND_URL`.
2. Instale as dependências e inicie o servidor de desenvolvimento:

```bash
cd web
npm install
npm run dev
```

## Autor

Desenvolvido por **Willian Emboava**.
