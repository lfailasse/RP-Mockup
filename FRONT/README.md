# rp-front

Frontend do sistema de Requisições de Pagamento. Para rodar o projeto completo, veja o [README raiz](../README.md).

## Stack

- **React 18** + **React Router v6**
- **Axios** para comunicação com a API REST
- **STOMP + SockJS** para WebSocket em tempo real
- **react-select** para selects avançados
- **react-pdf** para visualização e download de PDFs
- **Material UI** para componentes de UI
- **Docker + Nginx** para build e deploy

## Funcionalidades

- Login com JWT, refresh token automático e redefinição de senha por e-mail
- Emissão de Requisições de Pagamento com suporte a múltiplos itens, anexos e rateio de centros de custo
- Fluxo de aprovação multi-departamento (Administrativo, Compras, RH, Orçamento, Contratos, Financeiro)
- Geração, visualização e download de RPs em PDF
- Assinaturas e carimbos digitais por cargo, aplicados diretamente no PDF via navegador
- Modelos salvos de RPs
- Histórico de auditoria por RP
- Chat de suporte em tempo real (WebSocket)
- Sistema de sugestões com votação
- Dashboard via embed do Metabase
- Interface responsiva

## Variáveis de ambiente

Apenas necessário para rodar fora do Docker. Crie um `.env` na raiz (veja `.env.example`):

```env
REACT_APP_API_URL=http://localhost:8080
REACT_APP_WS_URL=http://localhost:8080
REACT_APP_ORCAMENTOS_URL=           # opcional
REACT_APP_ORCAMENTOS_TOKEN=         # opcional
```

> Ao rodar via Docker Compose, essas variáveis não são necessárias — o Nginx faz o proxy internamente.
