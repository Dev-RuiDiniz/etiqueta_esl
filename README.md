# Vhera Tag | Etiquetas Digitais

O Vhera Tag ajuda equipes de loja a trocar preços de prateleira pelo computador. O operador escolhe o produto, associa a etiqueta eletrônica e envia o novo preço. A equipe pode acompanhar etiquetas, bateria, histórico e alertas pelo painel.

**Por onde começar:** faça uma troca simulada. Depois, faça o novo preço aparecer em **uma etiqueta física** antes de testar com um lote ou liberar a operação para a loja.

## Como funciona

1. Em **Catálogo**, cadastre o item com código, nome e preço.
2. Em **Rede de Etiquetas**, localize a etiqueta pelo código e vincule-a ao produto.
3. Em **Atualizações**, selecione a etiqueta vinculada e envie o novo preço.
4. Confira o valor no visor da etiqueta. Se o preço não mudou, veja o [fluxograma de diagnóstico](FLUXOGRAMA.md).

A **ESL** é a etiqueta eletrônica. A **central** (base station ou AP) conecta as etiquetas à infraestrutura da **GreenDisplay**, fornecedora que recebe os pedidos do Vhera Tag. Um **template** é o layout que define o que aparece no visor.

## Testar no Docker

Com o Docker Desktop aberto, execute na raiz do projeto:

```powershell
docker compose up --build -d
```

Abra [http://localhost:5173](http://localhost:5173). Abra **Atualizações → Atualização individual**. Em **Ativo digital**, escolha uma etiqueta de exemplo, preencha **Novo preço** e clique em **Enviar atualização**. O resultado aparece logo abaixo do formulário. O modo simulado pode apresentar falhas para exercitar a recuperação.

Use `docker compose logs -f web` para ver os logs e `docker compose down` para parar. Se a porta 5173 estiver ocupada, defina `$env:VHERA_PORT = '5180'` antes de subir e abra a porta escolhida. Reexecute com `--build` após mudanças no código.

### Testar com uma etiqueta física

Crie `.env.docker` na raiz com `ESL_HOST`, `ESL_CLIENT_ID`, `ESL_SIGN` e `ESL_STORE_CODE` da loja de teste. Use `ESL_IS_BASE64` conforme a configuração do fornecedor. O arquivo fica fora do Git. Veja [Acessos](ACESSOS.md) para obter esses valores.

```powershell
$env:VITE_API_MODE = 'real'
docker compose --profile real up --build -d
Invoke-RestMethod http://localhost:8787/readyz
```

O backend local usa SQLite no volume `vhera-data`. O teste da etiqueta segue o [roteiro de bancada](ROADMAP.md). Para voltar à demonstração, execute `docker compose --profile real down`, remova a variável com `Remove-Item Env:VITE_API_MODE` e suba o Compose novamente. O volume permanece disponível entre execuções.

### Testar sem Docker

Com Node.js 20+ e npm, rode `npm ci`, defina `$env:VITE_API_MODE = 'mock'` e execute `npm run dev`.

## Operar com mais de uma loja

Em **Administração → Lojas**, cadastre o nome e o código atribuído pela GreenDisplay. O código é único. Informe também o CNPJ e o endereço completo, se disponíveis. Use **Editar** para complementar a identificação de lojas existentes. No topo, escolha a unidade para consultar seus dados e enviar operações para seu código. O painel recarrega ao trocar de loja. Conclua envios em andamento antes de trocar. Usuários autenticados podem selecionar qualquer unidade cadastrada. A criação exige perfil administrador ou desenvolvedor.

Para habilitar o recurso no BFF, configure `VHERA_MULTI_STORE=true`, SQLite com armazenamento persistente e autenticação ativa. A configuração de conexão da GreenDisplay é compartilhada. O código de loja é aplicado por unidade. Uma instalação que já usa `ESL_STORE_CODE` cadastra esse código como loja legada e mantém o banco anterior associado a ela.

O cadastro fica em `data/stores.sqlite` dentro de `BFF_DATA_DIR`. As novas unidades guardam dados em `stores/<id>`. Para preservar o cadastro, os dados e a associação entre eles, inclua o diretório inteiro em backups de manutenção com o BFF parado. A implantação serverless atual mantém o modo de loja única.

## Onde encontrar cada informação

| Quero saber… | Onde ler |
|---|---|
| O que o produto faz e quais regras segue | [PRD.md](PRD.md) |
| O que falta fazer, em qual ordem e como dar aceite | [ROADMAP.md](ROADMAP.md) |
| Como o pedido chega à etiqueta e como investigar falhas | [FLUXOGRAMA.md](FLUXOGRAMA.md) |
| Como aplicar a identidade visual | [DESIGN.md](DESIGN.md) |
| Como trabalhar no repositório e validar mudanças | [AGENTS.md](AGENTS.md) |
| Quem fornece cada acesso e onde configurar os segredos | [ACESSOS.md](ACESSOS.md) |

## Guias e documentos de origem

- **Operação e demonstração:** [manual local](docs/MANUAL_EXECUCAO_CLIENTE.md), [roteiro de demonstração](docs/DEMO_CHECKLIST.md) e [modelo de configuração](.env.example).
- **Instalação e uso do fabricante:** [guia da central em português](BASE_STATION_WIFI_CONFIGURATION_PT.md), [original da central](Base%20Station%20WIFI%20Configuration.pdf), [manual ESL em português](ESL_MANUAL_PT.md) e [manual ESL original](ESL%20manual.pdf).
- **API do fabricante:** [referência em português](docs/API_ESL_INTEGRACAO_REFERENCIA_PT.md), [referência original](API%20Reference_20231118.pdf) e [referência Postman](API_POSTMAN_SITE_REFERENCE.md).
- **Ambiente real:** [deploy na Vercel e Supabase](docs/DEPLOY_VERCEL_SUPABASE.md), [decisão de migração](docs/DECISOES_MIGRACAO_CLOUD_VERCEL_SUPABASE_2026-04-08.md) e [decisão sobre os perfis](docs/DECISOES_RBAC_E_PAINEL_ADMIN_2026-04-08.md).
- **Consulta técnica:** [rotas, configuração, métricas e diagnóstico do backend](docs/REFERENCIA_OPERACIONAL_BFF.md).
- **Histórico técnico:** [integração ESL](docs/SISTEMA_E_INTEGRACAO_ESL.md), [relatório técnico em PDF](docs/relatorio_etiqueta_esl.pdf) e [estabilização local](docs/ESTABILIZACAO_2026-03-04.md). Esses textos registram a fase anterior com SQLite e podem citar perfis antigos.
- **Identidade visual:** [guia Vhera Tag](docs/brand/vhera-tag-design-system.md), [matriz de impacto](docs/brand/vhera-tag-impact-matrix.md), [instruções de assets](docs/brand/INSTRUCOES_ASSETS.md), [instruções do logo](docs/brand/INSTRUCOES_LOGO_OFICIAL.md) e [roteiro visual anterior](roadmap-vhera-tag-sdd-tdd.md). [Decisão LiveLabel](docs/DECISOES_REBRANDING_LIVELABEL_2026-04-08.md) e [design system LiveLabel](docs/brand/livelabel-design-system.md) registram a etapa anterior. Ainda há referências a LiveLabel na interface e nos arquivos.
