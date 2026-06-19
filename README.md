# Sistema de Requisições de Pagamento

Sistema web para digitalização e gestão de Requisições de Pagamento (RPs), eliminando a dependência de papel ao longo de todo o fluxo. O sistema centraliza a emissão, aprovação multi-departamental e arquivamento das RPs, com geração de PDF integrada e suporte a assinaturas e carimbos digitais diretamente pelo navegador — permitindo acompanhar cada etapa do processo até a conclusão sem necessidade de documentos físicos.

## Estrutura

```
.
├── BACK/    # API REST — Spring Boot
└── FRONT/  # Interface web — React
```

Veja os READMEs individuais para detalhes de stack e funcionalidades:
- [BACK/README.md](BACK/README.md)
- [FRONT/README.md](FRONT/README.md)

## Como rodar

### Pré-requisitos

- Docker e Docker Compose instalados
- OpenSSL (para gerar as chaves JWT)

### 1. Gerar as chaves RSA

```bash
mkdir jwt
openssl genrsa -out jwt/private.key 2048
openssl rsa -in jwt/private.key -pubout -out jwt/public.key
```

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

Preencha o `.env` com suas credenciais:

```env
MAIL_USERNAME=your_email@gmail.com
MAIL_PASSWORD=your_app_password
API_SECURITY_KEY=any_random_string
METABASE_SECRET=                    # opcional
```

> `MAIL_USERNAME` e `MAIL_PASSWORD` são usados para o envio de e-mail de redefinição de senha.
> O `API_SECURITY_KEY` pode ser qualquer string aleatória.

### 3. Subir os containers

```bash
docker compose up --build
```

O build da API leva alguns minutos na primeira vez por conta do Maven.

Após subir, acesse **http://localhost**.

## Observações

- O banco de dados (PostgreSQL) sobe automaticamente junto com os demais serviços
- O Nginx do frontend faz proxy das chamadas para a API internamente — não é necessário configurar URLs no código
- O Metabase é opcional; basta deixar `METABASE_SECRET` vazio se não for usar
