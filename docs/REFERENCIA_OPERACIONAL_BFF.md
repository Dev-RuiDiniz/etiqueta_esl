# Referência operacional do BFF

Consulta técnica complementar ao [README](../README.md). Para configuração de produção, use o [guia de deploy](DEPLOY_VERCEL_SUPABASE.md).

## Endpoints do BFF

### Operação ESL (`/api/esl/*`)

| Método | Rota | Uso |
|---|---|---|
| GET | `/api/esl/health` | Saúde da integração ESL |
| GET | `/api/esl/templates` | Consulta templates |
| GET | `/api/esl/status/summary` | Resumo de status |
| GET | `/api/esl/status/dashboard` | Dashboard agregado (KPIs, offlineByCorridor) |
| GET | `/api/esl/status` | Consulta paginada |
| POST | `/api/esl/status/sync` | Forçar sync |
| POST | `/api/esl/status/query` | Consulta por lista |
| GET | `/api/esl/products` | Listagem de produtos paginada (`?page=&size=`) |
| POST | `/api/esl/products/upsert` | Upsert unitário |
| POST | `/api/esl/products/upsert-bulk` | Upsert em lote |
| GET | `/api/esl/bindings` | Bindings (`?product_code=` opcional) |
| POST | `/api/esl/bind` | Bind unitário |
| POST | `/api/esl/bind/bulk` | Bind em lote |
| POST | `/api/esl/unbind` | Unbind |
| POST | `/api/esl/refresh/trigger` | Trigger de refresh |
| POST | `/api/esl/led/search` | LED search |
| POST | `/api/esl/direct` | Atualização direta |
| GET | `/api/esl/audit` | Auditoria (log completo) |
| GET | `/api/esl/audit/history` | Histórico formatado (produto + bind) |
| GET | `/api/esl/alerts` | Alertas derivados (OFFLINE, LOW_BATTERY, UPDATE_FAILED) |
| POST | `/api/esl/alerts/:id/resolve` | Resolve alerta (marca dead-letter como PROCESSED) |
| GET | `/api/esl/dead-letters` | Dead-letter |
| POST | `/api/esl/jobs/run` | Rodar ciclo de jobs manualmente |

### Autenticação e operação BFF

| Método | Rota | Uso |
|---|---|---|
| POST | `/api/auth/login` | Emite access/refresh token |
| POST | `/api/auth/refresh` | Renova token |
| POST | `/api/auth/logout` | Revoga refresh token |
| GET | `/api/admin/dashboard` | Dashboard administrativo agregado |
| GET | `/api/admin/users` | Lista usuários |
| POST | `/api/admin/users` | Cria usuário |
| PATCH | `/api/admin/users/:id` | Atualiza e-mail/perfil |
| POST | `/api/admin/users/:id/reset-password` | Redefine senha e revoga sessões |
| POST | `/api/admin/users/:id/revoke-sessions` | Revoga sessões ativas |
| GET | `/healthz` | Liveness do processo |
| GET | `/readyz` | Readiness (config + DB + auth + vendor) |
| GET | `/metrics` | Métricas Prometheus |

## Variáveis de ambiente

| Variável | Finalidade | Exemplo |
|---|---|---|
| `VITE_API_MODE` | `mock` ou `real` no frontend | `real` |
| `VITE_BFF_TARGET` | Proxy do Vite para o BFF | `http://127.0.0.1:8787` |
| `VITE_FORCE_API_ERROR` | Força erro no mock | `false` |
| `VITE_ENABLE_MOCK_FAILURE` | Falhas aleatórias no mock | `false` |
| `BFF_PORT` | Porta HTTP do BFF | `8787` |
| `LOG_LEVEL` | Nível de log do BFF | `info` |
| `ESL_ENABLE_JOBS` | Habilita jobs periódicos ESL | `true` |
| `ESL_RETENTION_INTERVAL_MS` | Intervalo do job de retenção | `43200000` |
| `ESL_HOST` | Host da API vendor | `https://esl.greendisplay.cn` |
| `ESL_CLIENT_ID` | `i_client_id` da API | `default` |
| `ESL_SIGN` | Assinatura exigida pelo vendor | `***` |
| `ESL_STORE_CODE` | Código da loja | `001` |
| `ESL_IS_BASE64` | Flag vendor | `0` |
| `BFF_PERSISTENCE_MODE` | `postgres`, `sqlite` ou `memory` | `postgres` |
| `DATABASE_URL` | URL de conexão Postgres/Supabase | `postgresql://...` |
| `BFF_DATA_DIR` | Diretório base local para banco/backup | `C:\\Users\\...\\AppData\\Local\\etiqueta_esl` |
| `BFF_BACKUP_ENABLED` | Liga job de backup local | `true` |
| `BFF_BACKUP_INTERVAL_MS` | Intervalo do backup automático | `86400000` |
| `BFF_BACKUP_RETENTION_COUNT` | Quantidade de backups mantidos | `7` |
| `BFF_SERVERLESS` | Ajusta runtime para serverless (Vercel) | `true` |
| `CRON_SECRET` | Segredo das rotas de cron da Vercel | `***` |
| `BFF_CRON_SECRET` | Alias local para segredo de cron | `***` |
| `BFF_AUTH_ENABLED` | Ativa JWT/RBAC | `true` |
| `ALLOWED_ORIGINS` | Origens permitidas no CORS (vírgula) | `http://localhost:5173` |
| `JWT_ACCESS_SECRET` | Segredo access token | `***` |
| `JWT_REFRESH_SECRET` | Segredo refresh token | `***` |
| `JWT_ACCESS_TTL` | TTL do access token | `15m` |
| `JWT_REFRESH_TTL` | TTL do refresh token | `7d` |
| `BFF_DEFAULT_ADMIN_EMAIL` | Email admin bootstrap | `admin@etiqueta.local` |
| `BFF_DEFAULT_ADMIN_PASSWORD` | Senha admin bootstrap | Defina uma senha própria |
| `METRICS_ENABLED` | Liga endpoint e coletores | `true` |
| `ESL_COMMAND_LOG_RETENTION_DAYS` | Retenção de auditoria | `30` |
| `ESL_DEAD_LETTER_RETENTION_DAYS` | Retenção de dead-letter | `30` |

## Métricas Prometheus

Além das métricas de infraestrutura, o BFF expõe contadores de eventos de negócio em `/metrics`:

| Métrica | Labels | Descrição |
|---|---|---|
| `esl_bff_products_synced_total` | `result` (success/failure) | Produtos sincronizados com vendor |
| `esl_bff_tags_bound_total` | `result` (success/failure) | Bindings realizados |
| `esl_bff_refreshes_triggered_total` | `result` (success/failure) | Refreshes disparados |

## Troubleshooting

- `readyz` em `503`: verificar `ESL_*`, modo de persistência e segredos JWT (quando auth ativo).
- Em Vercel, use `/api/healthz`, `/api/readyz` e `/api/metrics` (há rewrite para `/healthz`, `/readyz`, `/metrics`).
- Em Vercel sem `DATABASE_URL`, o runtime entra em fallback `memory` (apenas contingência temporária); para produção real configure `BFF_PERSISTENCE_MODE=postgres` + `DATABASE_URL`.
- Após configurar `DATABASE_URL`, confirme em `/api/readyz` que `data.checks.persistence_mode` retornou `postgres`.
- `401` em `/api/esl/*`: token ausente/inválido com `BFF_AUTH_ENABLED=true`.
- `403` em `/api/esl/*`: perfil sem permissão para a rota.
- `413` em POST: corpo JSON excede 1 MB. Reduza o payload.
- `422` em bind/upsert: campos obrigatórios ausentes ou inválidos (ver `data.field` na resposta).
- `429` em `/api/auth/login`: rate limit excedido (10/IP/15 min). Aguardar `Retry-After` segundos.
- Falha de restore: confirmar caminho do arquivo e integridade do backup SQLite.
