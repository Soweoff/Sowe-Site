# Sowe Studio — Site

Site do **Sowe Studio**: vitrine pública (serviços, portfólio, canais do YouTube, CS2 e produtos digitais) e área logada com o painel de agendamentos. Feito com React + TypeScript + Vite e conectado à [Sowe API](https://github.com/Soweoff/sowe-backend).

[![CI](https://github.com/Soweoff/Sowe-Site/actions/workflows/ci.yml/badge.svg)](https://github.com/Soweoff/Sowe-Site/actions/workflows/ci.yml)

Produção: <https://sowestudio.com.br>

## Páginas

| Rota | Página | Acesso |
|---|---|---|
| `/` | Apresentação pessoal e projetos em destaque | Público |
| `/portfolio` | Portfólio com filtros de vídeo, VFX, imóveis e sites | Público |
| `/agendar` | Agendamento público: o cliente escolhe um horário livre e envia o pedido | Público |
| `/youtube` | Canais do YouTube com inscritos e visualizações | Público |
| `/edition` | Serviços de edição, marketing, VFX e desenvolvimento | Público |
| `/cs2` | Atalho para /youtube#cs2 com patrocinadores e cupons | Público |
| `/products` | Cursos e produtos digitais (compra em links externos) | Público |
| `/websites` | Atalho para /portfolio?tipo=site | Público |
| `/privacidade` | Política de Privacidade (exigida pelo Google para o OAuth do YouTube) | Público |
| `/login` · `/register` | Entrar e criar conta | Público |
| `/dashboard` | Projetos, revisões, reuniões e compras da própria conta | Usuário logado |
| `/admin/agendamentos` | Aprovar ou recusar pedidos de agendamento | ADMIN ou requests |
| `/admin/tarefas` | Missões do dia (concluiu, some da lista), XP, nível e relatório | Somente `ADMIN` |
| `/admin/meta` | Meta de patrimônio (US$ 2 mi até 07/01/2028): progresso, dias restantes e carteira por categoria | Somente `ADMIN` |
| `/admin/metrics` | Métricas dos canais do YouTube (totais e períodos de 30/90/365 dias) | ADMIN ou metrics |
| `/admin` | Painel do administrador: agendamentos e usuários | Somente `ADMIN` |
| `/sobre` | História do Everton | Público |
| `/admin/dia` | Agenda da semana, missões, pedidos e entregas | ADMIN |
| `/admin/projetos` | Clientes, prévias, ajustes e entrega final | ADMIN ou projects |
| `/admin/vendas` | Registro, importação de planilha e exportação CSV | ADMIN ou sales |
| `/admin/portfolio` | Publicações e seleção de destaques | ADMIN ou catalog |
| `/admin/permissoes` | Delegação de módulos a contas cadastradas | ADMIN |
| `/dashboard/planejamento` | Planejamento TNK em leitura | planner |

## Operação

Aplique a atualização descrita no README de sowe-backend e publique a API antes do site. Os componentes do calendário administrativo, metas, missões, pedidos e métricas são os originais. O portal substitui o planejamento geral como primeira tela do cliente. Para autorizar a leitura da agenda TNK, selecione a conta em Permissões e marque o calendário TNK.

O catálogo combina os projetos originais de `src/data/projects.ts` e os itens cadastrados no painel. Use URLs públicas HTTPS para capas e portfólio e links de compra externos do Gumroad e da Hotmart para itens pagos. As imagens das seções de serviços e apresentação são ilustrativas. Para prévias e entregas privadas, ajuste as permissões do arquivo hospedado para a pessoa certa antes de colar o link.

Registre pagamentos confirmados em Vendas. Para importar, organize sete colunas na planilha conforme a tela e cole as células sem cabeçalho. Cada referência precisa ser única entre canais. Os lotes não associam compradores automaticamente. No cadastro individual é possível selecionar a conta verificada pelo administrador. Valores em moedas diferentes são separados. O saldo desconta somente os custos informados. Excluir um lançamento não processa estorno no provedor.

## Como a autenticação funciona

1. `Login.tsx` envia e-mail e senha para `POST /v1/auth/login`.
2. A API devolve um token JWT; o `AuthContext` guarda no `localStorage` e decodifica o papel (`USER` ou `ADMIN`).
3. O interceptor do Axios (`src/services/api.ts`) envia `Authorization: Bearer <token>` em todas as requisições. Se a API responder 401, a sessão é encerrada e o usuário volta ao login.
4. O `ProtectedRoute` exige uma sessão válida e o menu é montado com as permissões fornecidas pela API.

> O bloqueio do site é só de interface. A segurança de verdade está na API, que confere o token e o papel em cada requisição.

## Rodando localmente

Pré-requisito: Node.js 22+.

```bash
npm install
echo "VITE_API_URL=http://localhost:3000" > .env
npm run dev                 # http://localhost:5173
```

| Variável | Descrição |
|---|---|
| `VITE_API_URL` | URL base da Sowe API (sem barra no final). Sem ela, usa `http://localhost:3000`. |

O arquivo `.env` não vai para o GitHub.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Verifica os tipos (`tsc`) e gera a versão de produção em `dist/` |
| `npm run preview` | Serve a versão de produção localmente |
| `npm run lint` | ESLint |

## Stack

React 19 · TypeScript · Vite · React Router · Axios · FullCalendar (com `rrule`) · Vercel Analytics e Speed Insights.

## Deploy

Hospedado na **Vercel**, com deploy automático a cada push na `main` e *preview* para cada branch. O `vercel.json` redireciona todas as rotas para `index.html` (necessário para o React Router). Defina `VITE_API_URL` nas variáveis de ambiente do projeto na Vercel.

A API aceita requisições apenas dos domínios listados no CORS dela (`CORS_ORIGINS`); ao usar outro domínio ou o link de *preview*, inclua-o lá.

## Integração contínua

O workflow `.github/workflows/ci.yml` instala as dependências, roda o lint e faz o build a cada push e pull request.

## Estrutura

```
src/
  pages/        uma página por rota
  data/         projects.ts: lista editável do portfólio
  components/   layout e elementos compartilhados
  context/      AuthContext (sessão e papel do usuário)
  routes/       ProtectedRoute
  services/     api.ts (Axios) e errors.ts (mensagens de erro)
  styles/       estilos gerais e estilos isolados da nova interface
  studio/       painel, permissões, projetos, catálogo, relatórios e portal
```

## Observações

- As estatísticas do YouTube vêm de um Google Apps Script, consultado direto pelo navegador (não passam pela Sowe API).
- Os pagamentos dos cursos e produtos acontecem em links externos (Hotmart); o site não processa pagamentos.
