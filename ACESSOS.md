# Acessos e senhas | Vhera Tag

Peça acesso ao papel responsável abaixo. Os nomes das pessoas, projetos e entradas do cofre devem ser preenchidos pela equipe que administra o ambiente. Use credenciais da loja de teste para o Docker real.

| Acesso | Para quê | Com quem solicitar | Onde obter ou configurar |
|---|---|---|---|
| GitHub | Ler código e abrir PRs | Administrador do repositório | Convite à conta pessoal. Para SSH, use a configuração indicada em [AGENTS.md](AGENTS.md). |
| Vercel | Conferir deploy, logs e cron | Administrador do projeto Vercel | Convite ao projeto. Segredos nas variáveis do ambiente correspondente. |
| Supabase | Operar banco e migrações | Administrador do projeto Supabase | Convite ao projeto e `DATABASE_URL` obtida pelo canal autorizado. Configurar no backend. |
| GreenDisplay | Acompanhar central e etiqueta e autorizar chamadas | Responsável pela conta GreenDisplay da loja | Portal do fornecedor e cofre da equipe. Configurar `ESL_HOST`, `ESL_CLIENT_ID`, `ESL_SIGN`, `ESL_STORE_CODE` e `ESL_IS_BASE64` no backend conforme fornecido. |
| Central e rede da loja | Conectar e consultar a central | TI da loja ou instalador | Senha da rede no cofre da loja. Para a configuração inicial da central, siga o [manual do fabricante](BASE_STATION_WIFI_CONFIGURATION_PT.md). |
| Painel Vhera Tag | Operar etiquetas ou administrar contas | Administrador do Vhera Tag | Conta individual com o papel adequado. Para o bootstrap, configurar `BFF_DEFAULT_ADMIN_EMAIL` e `BFF_DEFAULT_ADMIN_PASSWORD` com valores próprios. A conta inicial recebe o perfil `desenvolvedor`. |
| Autenticação e cron | Assinar sessões e autenticar tarefas agendadas | Responsável pelo backend e pelo deploy | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` e `CRON_SECRET` nas variáveis privadas do ambiente. |

## Onde configurar

- **Demonstração no Docker:** o painel abre sem acesso ao fornecedor.
- **Docker com bancada:** use `.env.docker` para configurar o backend. Para testar login, preencha também `BFF_AUTH_ENABLED=true`, os dois segredos JWT e os dados da conta inicial antes de iniciar o backend com um volume novo.
- **Vercel:** configure os valores no ambiente correspondente conforme o [guia de deploy](docs/DEPLOY_VERCEL_SUPABASE.md). Use variáveis `VITE_*` apenas para parâmetros públicos do frontend.
- **Cofre da equipe:** guarde senhas, chaves e strings de banco na entrada do serviço e ambiente corretos. Em tickets, documentos e logs, registre somente a referência à entrada.
