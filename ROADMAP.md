# Roadmap | Roteiro de teste e operação

O sistema já funciona. Este roteiro orienta a instalação local, a repetição de testes e a coleta de evidências quando houver mudanças de ambiente, equipamento ou configuração.

| Etapa | Quem executa | O que fazer | Evidência para concluir |
|---|---|---|---|
| 1. Docker local | Desenvolvimento ou operador | Subir em modo simulado pelo [README](README.md), abrir o painel, escolher uma etiqueta de exemplo e enviar um preço. | Painel abre e o formulário exibe o resultado da simulação. |
| 2. Bancada | TI da loja e operador | Obter os [acessos](ACESSOS.md), configurar uma central e identificar uma etiqueta de teste. Subir o Docker em modo real. | Central online no portal do fornecedor, etiqueta identificada e backend pronto. |
| 3. Atualização física | Operador | Criar um produto de teste, vincular a etiqueta e enviar um preço novo. Comparar produto e preço no visor. | Código da etiqueta, valor esperado, valor visto e tempo decorrido. |
| 4. Recuperação | Operador e TI da loja | Simular indisponibilidade na bancada, verificar status e histórico, restabelecer a conexão e repetir o envio controlado. | Resultado da falha registrado e preço físico conferido após recuperação. |
| 5. Nuvem | Desenvolvimento | Quando houver novo deploy, seguir o [guia Vercel e Supabase](docs/DEPLOY_VERCEL_SUPABASE.md). Conferir Postgres na rota de prontidão, login, permissões, rotinas agendadas e atualização ponta a ponta. | Ambiente e papel validados, banco persistente e resultado de uma atualização real registrado. |
| 6. Lote | Operador | Preparar um CSV pequeno conforme o [PRD](PRD.md), comparar a prévia, enviar e investigar falhas por item. | Contagem de itens conciliada e preços da amostra conferidos no visor. |

## Pontos de verificação quando houver mudanças

- **Fila e prazos na nuvem.** Há uma fila em memória. Ao alterar o deploy ou o agendamento, teste se operações pendentes sobrevivem a uma troca de instância e atendem ao prazo pactuado com a loja. Se houver perda, investigue o caminho de envio e a persistência da fila antes de ampliar o teste. O agendamento versionado é diário.
- **Dados legados.** Se houver um SQLite a migrar, faça backup e valide o destino antes de transferir a operação. Compare contagens do relatório de migração e confira usuários, produtos e vínculos da amostra. [Guia de deploy](docs/DEPLOY_VERCEL_SUPABASE.md).
- **Evidência de cada execução.** Anote data, ambiente, operador, produto, etiqueta, valor esperado, valor observado, tempo e identificador do pedido quando disponível. Registre segredos apenas nos locais definidos em [Acessos](ACESSOS.md).
