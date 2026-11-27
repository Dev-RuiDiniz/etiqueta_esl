# Fluxograma | Do computador à prateleira

## Por onde passa o pedido

```mermaid
flowchart LR
    A["Operador no painel Vhera Tag"] --> B["Backend Node.js"]
    B --> C["API GreenDisplay"]
    C --> D["Central da loja"]
    D --> E["Etiqueta eletrônica"]
    E -. "Status disponível via fornecedor" .-> D
    D -.-> C
    C -.-> B
    B -.-> A
    B --> F["SQLite local ou Postgres na nuvem"]
```

O backend recebe as ações do painel e conversa com a API do fornecedor. A central é a ponte física até a etiqueta. Em demonstração, o painel simula o envio.

## Como trocar e conferir um preço

```mermaid
flowchart TD
    A["Cadastrar ou localizar o produto"] --> B["Identificar e vincular a etiqueta"]
    B --> C["Enviar o novo preço"]
    C --> D{"O envio foi aceito?"}
    D -->|Não| E["Ler o erro e consultar o histórico"]
    D -->|Sim| F{"O visor mostra o valor esperado?"}
    F -->|Sim| G["Registrar a conferência"]
    F -->|Não| H["Checar vínculo, template, status e central"]
    E --> I["Corrigir a causa e repetir o teste"]
    H --> I
    I --> C
```

| O que você vê | Onde verificar primeiro |
|---|---|
| O painel nem abre | Docker, porta configurada e logs de `web`. |
| O envio é rejeitado | Credenciais e código da loja, mensagem da operação e logs do backend. |
| A etiqueta está offline | Energia e internet da central, estado no portal GreenDisplay e bateria da etiqueta. |
| A etiqueta está online com preço antigo | Código da etiqueta e do produto, vínculo ativo, template, disparo e resultado na API. Compare com o visor. |

Veja as [regras de negócio](PRD.md) e o [roteiro de testes](ROADMAP.md).
