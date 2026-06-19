# rp-api

Backend do sistema de Requisições de Pagamento. Para rodar o projeto completo, veja o [README raiz](../README.md).

## Stack

- **Java 17** + **Spring Boot 3**
- **Spring Security** com autenticação JWT (RSA) e refresh token
- **Spring Data JPA** + **Hibernate** (PostgreSQL)
- **WebSocket** (STOMP + SockJS) para notificações em tempo real
- **Spring Mail** para envio de e-mail (redefinição de senha)
- **MapStruct** para mapeamento de DTOs
- **Docker** para containerização

## Funcionalidades

- Autenticação com JWT (RS256) e refresh token rotativo
- Controle de acesso por cargos e departamentos (ADMIN, ADMINISTRATIVO, COMPRAS, RH, FINANCEIRO, CONTRATOS, ORÇAMENTO, GERENCIA)
- CRUD completo de Requisições de Pagamento com fluxo de aprovação multi-etapa
- Upload e armazenamento de anexos (NF, documentos)
- Histórico de auditoria de alterações por RP
- WebSocket para chat de suporte interno
- Sistema de sugestões com votação
- Integração com Metabase (embed de dashboards via JWT)

## Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `DB_URL` | URL JDBC do banco de dados |
| `DB_USERNAME` | Usuário do banco |
| `DB_PASSWORD` | Senha do banco |
| `MAIL_USERNAME` | Conta Gmail para envio de e-mails |
| `MAIL_PASSWORD` | App password do Gmail |
| `JWT_PRIVATE_KEY_PATH` | Caminho para a chave privada RSA (`.key`) |
| `JWT_PUBLIC_KEY_PATH` | Caminho para a chave pública RSA (`.key`) |
| `API_SECURITY_KEY` | Chave de API para acesso a endpoints internos |
| `METABASE_SECRET` | Secret do Metabase para embed de dashboards |
| `APP_URL` | URL base do frontend (para links nos e-mails) |
| `METABASE_HOST` | URL da instância Metabase |
