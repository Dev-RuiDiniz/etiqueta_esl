# Instruções de trabalho | etiqueta_esl

- Antes de responder ou agir, leia e aplique a skill global `C:/Users/Administrador/.codex/skills/karpathy-guidelines/SKILL.md`.
- Use pt-BR em comunicação, documentação, interface e comentários. Preserve identificadores e termos oficiais quando necessário.
- Use Conventional Commits em pt-BR quando o repositório não definir outro padrão. Escreva a descrição no imperativo, por exemplo `docs(esl): descreva o piloto de etiquetas`. Escreva título e descrição de PR em pt-BR e inclua alterações, validação, impactos e evidência quando aplicável.
- Em novos acessos SSH, prefira `C:/Users/Administrador/.ssh/Dev.RuiDiniz_ed25519` e confira o fingerprint antes de autorizar a chave no destino.

## Onde trabalhar

- `src/` contém as telas React e os serviços do frontend.
- `server/` contém o backend Node.js, a integração GreenDisplay, autenticação, repositórios e testes.
- `api/entry.js` e `vercel.json` definem a entrada do backend na Vercel, encaminhamento de rotas e agendamento.
- Consulte [DESIGN.md](DESIGN.md) para mudanças de interface, tipografia, cores e acessibilidade.
- As regras de produto estão no [PRD](PRD.md). Consulte o [roadmap](ROADMAP.md) para evidência e critérios de aceite. Mantenha guias históricos identificados como referência quando divergirem da operação atual.

## Como validar

| Quando | Verificação |
|---|---|
| Documentação | Conferir links, comandos, termos, diagramas e exemplos contra o código. Revisar o diff para detectar segredos. |
| Mudança de frontend | Rodar `npm run lint` e `npm run build`. Exercitar a tela alterada em modo simulado. |
| Mudança de backend | Rodar `npm run test:bff` e `npm run lint`. Usar banco e credenciais de teste quando a mudança exigir integração. |
| Bancada e produção | Seguir o [roadmap](ROADMAP.md) e registrar ambiente, cenário e resultado observado, mantendo segredos fora do registro. |

Use `npm ci` para obter as dependências do lockfile. Para testes físicos, confirme loja e código da etiqueta antes de enviar comandos. Trabalhe em bancada com produtos e etiquetas reservados para o piloto. Consulte [Acessos](ACESSOS.md) para configurar credenciais.
