# DESIGN | Vhera Tag

Este é o guia visual do painel. O objetivo é ajudar a equipe da loja a localizar uma etiqueta, atualizar um preço e reconhecer falhas rapidamente.

## Identidade e paleta

Use o nome **Vhera Tag**. A assinatura completa combina o logo original com o nome e a descrição “Etiquetas Digitais”. Use a variante compacta na navegação e a completa no login. Preserve proporções e cores dos arquivos de marca existentes.

| Papel | Cor | Aplicação |
|---|---|---|
| Grafite | `#171A20` | Barra lateral, faixa da visão geral e texto principal |
| Grafite elevado | `#252A34` | Variação da faixa escura |
| Âmbar | `#FFB000` | Ação principal e indicação de rota ativa |
| Âmbar interativo | `#F59E00` | Hover e estado pressionado da ação principal |
| Fundo | `#F4F5F7` | Plano de fundo da área de trabalho |
| Branco | `#FFFFFF` | Cartões, formulários, tabelas e barra superior |
| Linha | `#E1E5EB` | Divisórias e contornos de cartões |
| Texto secundário | `#515D6D` | Descrições, rótulos auxiliares e metadados |
| Texto sobre grafite | `#F4F8FB` e `#D5DBE4` | Títulos e apoio |

O âmbar de marca usa texto grafite. Sobre fundo claro, ações secundárias usam texto escuro e contorno neutro. O foco usa `#946000` sobre superfícies claras e `#FFCF69` nas áreas escuras.

| Estado operacional | Tratamento |
|---|---|
| Online ou sucesso | Verde. Na visão geral, `#168053`. |
| Offline ou erro | Vermelho. Na visão geral, `#BA303A`. |
| Atenção ou bateria baixa | Âmbar escuro. Na visão geral, `#A2570A`. |
| Estado neutro | Cinza azulado. Na visão geral, `#657386`. |

Sempre acompanhe a cor do estado com um rótulo. Use cores de status para dados operacionais e o âmbar da marca para ações e navegação.

## Tipografia e espaço

- **Plus Jakarta Sans** na interface, com fonte sans-serif do sistema como alternativa. **JetBrains Mono** para códigos e trechos técnicos, com fallback monoespaçado.
- Título de página entre **29 e 40 px**, peso 800. Título da visão geral entre **32 e 53 px**. Títulos de seção entre 16 e 20 px. Texto corrente em 16 px e rótulos secundários entre 12 e 14 px. Valores de indicadores usam 29 a 42 px, peso 800 e algarismos tabulares.
- Use a escala de 4, 8, 12, 16, 20, 24 e 32 px para agrupar elementos. A área de conteúdo usa de 16 a 42 px de margem interna, conforme a tela.
- Cantos de 8 px para controles, 14 px para cartões e 20 px para a faixa de destaque. Borda fina e sombra leve para separar superfícies.

## Layout e componentes

- **Navegação:** barra grafite de 248 px no desktop. Abaixo de 992 px, use o menu em diálogo lateral, com botão de fechar, Escape e retorno de foco. Separe operação de administração e sinalize a rota atual.
- **Barra superior:** concentre contexto, seletor e ações de sessão. Identifique o modo simulado como “Demonstração”. Mostre status de conectividade em telas alimentadas por dados operacionais.
- **Visão geral:** exiba ações de ver etiquetas e atualizar preço primeiro. Use quatro colunas de indicadores a partir de 1200 px e duas em larguras menores. Os detalhes usam duas colunas a partir de 768 px. Em tablet, reserve espaço para o resumo de sincronização e mantenha os atalhos com pelo menos 44 px de altura. Cada barra de corredor tem rótulo e valor, usando a maior contagem exibida como referência visual.
- **Login:** mantenha o cartão centralizado, com campos de 16 px, botões de pelo menos 44 px, opção de mostrar a senha e entrada identificada para o modo demonstração. Em telas estreitas ou baixas, reduza o espaçamento antes de reduzir o texto. Use uma ação principal por modo de acesso.
- **Formulários:** mantenha rótulo associado ao campo e altura de 44 px para campos comuns. Posicione a ação primária perto dos dados que ela envia. Mostre erros em texto e mantenha a ação de recuperação visível.
- **Tabelas:** cabeçalho cinza-claro, separadores discretos e rolagem horizontal no próprio contêiner quando necessário. Preserve o nome e a unidade de cada coluna. Quando uma tabela larga exigir rolagem no tablet, permita focar seu contêiner com o teclado.
- **Telas operacionais no celular:** abaixo de 768 px, as listas de etiquetas, produtos, atualizações em lote, incidentes, histórico e administração usam registros em cartões com rótulos e ações visíveis. No desktop, as mesmas listas usam tabelas. Mostre os filtros antes dos resultados e indique quando a busca cobre apenas a página carregada. Agrupe campos opcionais em uma seção expansível.
- **Estados:** mostre carregamento, vazio, erro e sucesso junto da área afetada. Use textos curtos e específicos. Respeite preferência por movimento reduzido e mantenha o foco visível para teclado.

## Implementação

Os tokens e estilos compartilhados ficam em [theme.css](src/styles/theme.css). Os ajustes das telas operacionais ficam em [operations.css](src/styles/operations.css). Use os componentes do projeto antes de introduzir variações. Ao mudar estilos, verifique a visão geral, o formulário de preço, o menu compacto e o contraste nos estados interativos.
