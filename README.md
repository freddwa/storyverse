# STORYVERSE — MVP 0.1

Aplicação web responsiva para criar universos, personagens, locais, histórias, capítulos e escolhas interativas.

## O que funciona nesta primeira versão

- Dashboard com visão geral e projetos recentes.
- Criação, listagem, busca e exclusão de universos.
- Cadastro de personagens, locais e regras do universo.
- Criação de histórias e capítulos.
- Editor com salvamento automático no navegador.
- Escolhas interativas com texto e consequência.
- Exportação de histórias em Markdown.
- Temas de destaque dourado, violeta, azul e rosé.
- Estrutura inicial de autenticação Supabase, schema SQL com RLS e Edge Function de IA.

## Importante: estado real do MVP

Esta entrega funciona imediatamente em **modo local**, sem contas externas. Nesse modo, os dados ficam no `localStorage` do navegador e não sincronizam entre dispositivos. Não use o modo local como único armazenamento de histórias importantes: faça exportações.

A autenticação Supabase está conectada ao cliente quando as variáveis de ambiente são preenchidas, mas a sincronização completa das entidades com o banco ainda precisa ser implementada. O SQL e a função de IA são uma base de integração, não um backend já implantado. A tela do assistente exibe instruções enquanto a integração não estiver conectada.

## Requisitos

- Node.js 20 ou superior recomendado
- npm

## Rodar no computador

1. Extraia o ZIP.
2. Abra o terminal na pasta `storyverse`.
3. Instale as dependências:

   ```bash
   npm install
   ```

4. Inicie:

   ```bash
   npm run dev
   ```

5. Abra o endereço local mostrado pelo Vite (normalmente `http://localhost:5173`).

Para testar a versão local, não é necessário configurar Supabase.

## Configurar Supabase (etapa seguinte)

1. Crie um projeto no Supabase.
2. No SQL Editor, execute `supabase/schema.sql`.
3. Copie `.env.example` para `.env.local`.
4. Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com os valores do painel Supabase.
5. Reinicie `npm run dev`.

A autenticação ficará disponível. **O app ainda não sincroniza automaticamente mundos/histórias com as tabelas**; isso é uma próxima etapa de implementação e teste.

## Preparar IA com Edge Function

1. Instale e configure a Supabase CLI.
2. Faça login e associe o projeto.
3. Configure a chave como secret, nunca no frontend:

   ```bash
   supabase secrets set GEMINI_API_KEY=SUA_CHAVE
   ```

4. Faça deploy:

   ```bash
   supabase functions deploy story-assistant
   ```

A função valida o usuário e mantém a chave do provedor no servidor. Antes de abrir a IA a usuários, configure limites de uso, tratamento de erros e revise os termos de privacidade/uso de dados do provedor. O componente visual ainda precisa chamar `supabase.functions.invoke('story-assistant', ...)` e tratar a resposta; isso está reservado para a próxima integração.

## Estrutura

```text
storyverse/
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── styles.css
│   └── supabase.js
├── supabase/
│   ├── schema.sql
│   └── functions/story-assistant/index.ts
├── .env.example
├── index.html
└── package.json
```

## Próximas etapas de desenvolvimento

1. Persistência real no Supabase (CRUD e migração dos dados locais).
2. Fluxo completo de autenticação e recuperação de senha.
3. Integração da função de IA no editor, com contexto do universo e da história.
4. Testes de segurança/RLS, limites de IA e exportação/importação.
5. Publicação e domínio.

## Segurança e privacidade

- A chave de IA não deve ser incluída em variáveis `VITE_*` nem enviada ao navegador.
- As políticas RLS do SQL limitam o acesso aos registros pelo `user_id`.
- Nesta versão, conteúdo é armazenado localmente no navegador. Limpar os dados do site ou trocar de dispositivo pode remover o acesso a esse conteúdo.
- Não há compartilhamento público nesta versão.
