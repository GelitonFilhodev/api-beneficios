# API Benefícios

Microsserviço REST para gerenciar benefícios de funcionários (vale-alimentação, vale-transporte, plano de saúde), construído com Node.js, Express e Sequelize. Parte de um conjunto de APIs integradas junto com [api-funcionarios](https://github.com/GelitonFilhodev/api-funcionarios) e [api-folhapagamento](https://github.com/GelitonFilhodev/api-folhapagamento).

## Visão geral

Este serviço é notificado automaticamente pela `api-funcionarios` sempre que um novo funcionário é cadastrado, e registra os benefícios correspondentes a ele.

**Arquitetura:** MVC (models, controllers, routes), atuando como microsserviço consumidor de eventos HTTP disparados por outro serviço.

Observações do código:

- Endpoints definidos em `routes/BeneficioRoutes.js`: `POST /beneficios` e `GET /beneficios`.
- Modelo Sequelize: `models/Beneficio.js` (tabela `Beneficios`), com campos:
  - `id` (integer, autoincrement)
  - `funcionarioId` (integer, obrigatório) — referência ao funcionário na `api-funcionarios`
  - `valeAlimentacao` (decimal, obrigatório)
  - `valeTransporte` (boolean, obrigatório)
  - `planoSaude` (decimal, obrigatório)
- O servidor inicializa em `server.js`, roda `sequelize.sync({ alter: true })` para sincronizar o schema e só sobe o servidor após a sincronização ser concluída.
- Migration versiona o schema da tabela `Beneficios`.

## Requisitos

- Node.js >= 16
- Banco MySQL (configurado via Sequelize)
- Variáveis de ambiente (exemplo):
  - `DB_NAME`
  - `DB_USER`
  - `DB_PASSWORD`
  - `DB_HOST`
  - (opcional) `NODE_ENV`

## Como executar (local)

1. Clone o repositório:
   ```bash
   git clone https://github.com/GelitonFilhodev/api-beneficios.git
   cd api-beneficios
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Crie um arquivo `.env` na raiz com as variáveis acima (exemplo abaixo).
4. Rode as migrations para criar as tabelas:
   ```bash
   npx sequelize-cli db:migrate
   ```
5. Inicie o servidor:
   ```bash
   npm start
   ```

### Exemplo de `.env`

```env
DB_NAME=beneficios_db
DB_USER=root
DB_PASSWORD=sua_senha
DB_HOST=localhost
NODE_ENV=development
```

> ⚠️ Não commite credenciais reais. Use `.env` para segredos locais e mantenha `config/config.json` (Sequelize CLI) lendo de variáveis de ambiente.

## Endpoints

### `POST /beneficios`

Cadastra um benefício para um funcionário. Normalmente chamado automaticamente pela `api-funcionarios` no momento do cadastro.

**Corpo da requisição:**
```json
{
  "funcionarioId": 1
}
```

**Resposta (201):**
```json
{
  "id": 1,
  "funcionarioId": 1,
  "valeAlimentacao": 700,
  "valeTransporte": true,
  "planoSaude": 250
}
```

> ⚠️ **Observação:** atualmente os valores de `valeAlimentacao` (700), `valeTransporte` (true) e `planoSaude` (250) estão fixos no `BeneficioController.cadastrar`, independente do que vier no corpo da requisição — inclusive o `salario` e `cargo` que a `api-funcionarios` já envia na integração não são usados ainda. Uma melhoria natural é tornar esses valores dinâmicos (ex.: `valeAlimentacao` proporcional ao cargo, ou configurável por faixa salarial).

### `GET /beneficios`

Lista todos os benefícios cadastrados.

## Integração com outras APIs

- **api-funcionarios**: dispara um `POST /beneficios` para este serviço sempre que um funcionário é cadastrado, enviando `funcionarioId`, `salario` e `cargo`.

## Estrutura do projeto

```
config/
└── database.js
controller/
└── BeneficioController.js
migrations/
└── 20260715202927-criar-beneficios.js
models/
├── index.js
└── Beneficio.js
routes/
└── BeneficioRoutes.js
app.js
server.js
```

## Melhorias futuras

- Calcular os valores dos benefícios dinamicamente com base em `salario`/`cargo` recebidos
- Validação de payload (ex.: `express-validator` ou `joi`)
- Endpoint de consulta de benefícios por `funcionarioId`
- Testes automatizados (`jest`)
