# PRD | Regras de negócio do Vhera Tag

## Objetivo

Permitir que a equipe da loja atualize o preço na prateleira, veja o resultado informado pelo sistema e encontre etiquetas que precisem de atenção. O primeiro aceite real exige uma troca de preço conferida no visor de uma etiqueta de teste.

## Regras operacionais

| Área | Regra |
|---|---|
| Produtos | O formulário exige código do produto, nome e preço principal positivo. O código identifica o produto no envio. Preço promocional e preço de origem são opcionais. O layout da etiqueta determina quais campos aparecem no visor. |
| Etiquetas | Identifique cada unidade pelo código ESL. Consulte conectividade e bateria conforme os dados disponíveis. Use a busca por LED, quando disponível, para localizar fisicamente uma unidade. |
| Vínculos | Associe a etiqueta ao produto correto antes de atualizar o preço. A associação é enviada ao fornecedor e registrada após sucesso. Troca ou remoção de vínculo deve ser seguida de atualização e conferência do visor no piloto. |
| Atualização individual | O fluxo real salva o preço no cadastro do fornecedor e dispara a atualização para a etiqueta selecionada. Se o preço for salvo e o disparo falhar, consulte histórico, vínculo e status antes de reprocessar. |
| Atualização em lote | Importe um CSV, confira a prévia e só então envie. Para o fluxo real, inclua SKU, preço positivo e código da etiqueta, nessa ordem. Exemplo de linha sem cabeçalho: `SKU001;12,90;CODIGO_ETIQUETA`. O leitor limita o arquivo a 2 MB e 5.000 linhas não vazias e descarta linhas com preço inválido. Compare a prévia com a lista original e confira o resultado por item antes de reenviar falhas. |
| Status | **Enviado** indica que a operação foi encaminhada. No fluxo atual, **Confirmado** pode indicar que a etiqueta estava online quando consultada. Para o aceite do piloto, **Preço conferido** exige comparar o visor físico com o valor esperado. |
| Alertas e histórico | Use os alertas para investigar problemas operacionais e o histórico para consultar os eventos registrados. Anote a evidência física do piloto e o identificador da solicitação quando disponível. |

## Quem pode fazer o quê

Com autenticação habilitada, o servidor aplica as permissões:

| Perfil | Permissões |
|---|---|
| `usuario` | Consulta e operação diária de produtos, etiquetas e atualizações. |
| `administrador` | Operação diária, painel administrativo e gestão de contas conforme as restrições do backend. A concessão do perfil `desenvolvedor` fica reservada a esse próprio perfil. |
| `desenvolvedor` | Administração completa, auditoria detalhada, diagnóstico de falhas e execução manual de rotinas sensíveis. |

A decisão de perfis está no [registro de RBAC](docs/DECISOES_RBAC_E_PAINEL_ADMIN_2026-04-08.md). A gestão de usuários e o acompanhamento de templates e centrais fazem parte do painel administrativo. A criação e a edição de templates e centrais pelo Vhera Tag ficaram fora da primeira versão administrativa. Multi-tenant ficou fora da etapa inicial de migração cloud.

## O que ainda precisa de aceite

O software contém os fluxos acima. Compatibilidade do equipamento, campos exibidos, tempo aceitável de atualização, recuperação após falha e confirmação física precisam de evidência no [piloto](ROADMAP.md).
