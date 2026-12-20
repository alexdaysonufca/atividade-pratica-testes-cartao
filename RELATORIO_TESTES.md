# Relatório de Testes Automatizados - GRUPO 11

[![Avaliação dos Testes Automatizados][selo-ci]][workflow-ci]

[selo-ci]: https://github.com/alexdaysonufca/atividade-pratica-testes-cartao/actions/workflows/testes.yml/badge.svg
[workflow-ci]: https://github.com/alexdaysonufca/atividade-pratica-testes-cartao/actions/workflows/testes.yml

## Identificação

| Campo | Valor |
| --- | --- |
| Instituição | Universidade Federal do Cariri (UFCA) |
| Curso | Análise e Desenvolvimento de Sistemas |
| Disciplina | Segurança, Testes e Validação de Sistemas |
| Professor | Rodolfo Alves de Oliveira |
| Data | 20/12/2026 |
| Grupo | GRUPO 11 |
| Integrantes | Antonio Alex Dayson Tomaz; Maria Alexsandra Tomaz |
| Sistema sob teste | `solicitarCartao()` em `src/solicitaCartao.js` |
| Suíte de testes | `tests/solicitaCartao.test.js` |

## Resumo dos Resultados

| Critério | Exigência | Resultado obtido |
| --- | --- | --- |
| Testes funcionais | 14 cenários obrigatórios | 14 de 14 implementados |
| Total de testes | - | 33 aprovados, 0 falhas |
| Cobertura | 90% por indicador | 100% nos 4 indicadores |
| Jest e Mock | Uso correto | `jest.mock` e `mockReturnValue` |
| Prettier | Código formatado | `npm run format:check` aprovado |
| Qualidade | Verificações efetivas | 8 de 8 mutantes detectados |

## Como Executar

Pré-requisito: Node.js 22 (mesma versão do workflow de CI).

```bash
npm install
npm test -- --coverage
npm run format:check
```

Scripts auxiliares adicionados ao `package.json`, sem alterar os
existentes:

| Script | Comando | Finalidade |
| --- | --- | --- |
| `test:coverage` | `jest --coverage` | Atalho para testes com cobertura |
| `format` | `prettier --write ...` | Formata `src/` e `tests/` |

## Estratégia de Teste

### Isolamento da Dependência Externa

A função `consultarInadimplencia()` consulta um sistema externo e, na
implementação original, retorna um valor aleatório (`Math.random()`). Para
tornar os testes determinísticos, o módulo é substituído por um mock:

```javascript
jest.mock("../src/consultaCliente");

const { consultarInadimplencia } = require("../src/consultaCliente");
const { solicitarCartao } = require("../src/solicitaCartao");
```

- Cada teste define explicitamente o comportamento do mock:
  `mockReturnValue(true)` para cliente inadimplente e
  `mockReturnValue(false)` para cliente adimplente.
- `jest.resetAllMocks()` em `beforeEach` limpa o histórico de chamadas e os
  retornos configurados, impedindo que um teste interfira em outro.
- A interação com o mock é verificada com `toHaveBeenCalledTimes`,
  `toHaveBeenCalledWith`, `toHaveBeenNthCalledWith` e
  `not.toHaveBeenCalled`.

### Qualidade das Asserções

- Retornos validados com `toEqual` sobre o **objeto completo** (`nome`,
  `modalidade`, `limite` e `motivo`), e não apenas sobre campos isolados.
- Exceções validadas pelo tipo (`toThrow(Error)`) e pela mensagem exata
  (`toThrow(/^Idade inválida$/)`).
- Testes organizados no padrão Arrange, Act, Assert.
- Cada teste traz um identificador (`[CT-01]` a `[CT-14]` e `[CE-01]` a
  `[CE-08]`) que o liga à matriz de rastreabilidade abaixo.

### Organização da Suíte

| Bloco `describe` | Conteúdo | Testes |
| --- | --- | --- |
| A. Validação da idade | Cenários obrigatórios 1 a 4 | 4 |
| B. Consulta de inadimplência | Cenários obrigatórios 5 a 7 | 3 |
| C. Análise da renda | Cenários obrigatórios 8 a 12 | 5 |
| D. Retorno da função | Cenários obrigatórios 13 e 14 | 2 |
| E. Cenários complementares | Robustez e valores limite | 19 |

## Matriz de Rastreabilidade

### Cenários Obrigatórios

| Nº | Cenário do enunciado | Teste | Entrada principal |
| --- | --- | --- | --- |
| 1 | Idade inferior a 18 anos | CT-01 | Idade `17` |
| 2 | Idade não inteira | CT-02 | Idade `18.5` |
| 3 | Consulta não executada | CT-03 | Idades `17` e `18.5` |
| 4 | Idade igual a 18 anos | CT-04 | Idade `18` |
| 5 | Cliente inadimplente negado | CT-05 | Mock `true` |
| 6 | CPF encaminhado à consulta | CT-06 | CPF `98765432100` |
| 7 | Inadimplência veta Premium | CT-07 | Mock `true`, renda `10000` |
| 8 | Renda inferior a R$ 1.500 | CT-08 | Renda `1499.99` |
| 9 | Padrão com renda de R$ 1.500 | CT-09 | Renda `1500` |
| 10 | Padrão com renda de R$ 4.999,99 | CT-10 | Renda `4999.99` |
| 11 | Premium com renda de R$ 5.000 | CT-11 | Renda `5000` |
| 12 | Premium com renda acima de R$ 5.000 | CT-12 | Renda `8000` |
| 13 | Campos do objeto retornado | CT-13 | Chaves exatas e tipos |
| 14 | Remoção de espaços do nome | CT-14 | Nome `"  Ana Lima  "` |

O cenário 3 é verificado com as duas causas de rejeição (idade inteira
menor que 18 e idade não inteira), exercitando os dois lados do operador
lógico da validação.

### Cenários Complementares

| Teste | Cenário | Casos |
| --- | --- | --- |
| CE-01 | Idades `0`, `-1` e `17.99` rejeitadas | 3 |
| CE-02 | Idades `"18"`, `"25"`, `NaN`, `null` e `undefined` | 5 |
| CE-03 | Rendas `1500.01` (Padrão) e `5000.01` (Premium) | 2 |
| CE-04 | Rendas `0` e `-100` reprovadas | 2 |
| CE-05 | `trim()` com tabulação e quebra de linha nas 4 saídas | 4 |
| CE-06 | Inadimplência tem prioridade sobre a renda | 1 |
| CE-07 | CPFs distintos em chamadas sucessivas | 1 |
| CE-08 | Consulta substituída por mock determinístico | 1 |

O caso `"18"` do CE-02 é o mais incisivo: `"18" < 18` resulta em `false`
no JavaScript, de modo que somente `Number.isInteger` impede que a
solicitação prossiga.

## Cobertura de Código

Resultado de `npm test -- --coverage`, calculado exclusivamente sobre
`src/solicitaCartao.js`, conforme `collectCoverageFrom`:

| Arquivo | Statements | Branches | Functions | Lines |
| --- | --- | --- | --- | --- |
| `solicitaCartao.js` | 100% | 100% | 100% | 100% |

## Formatação com Prettier

A formatação é verificada com a configuração oficial do repositório
(`.prettierrc`), sem alterações:

```json
{
  "semi": true,
  "singleQuote": false,
  "trailingComma": "none"
}
```

- **Ponto e vírgula:** obrigatório (`semi: true`).
- **Vírgula final:** não utilizada (`trailingComma: "none"`).
- **Indentação:** 2 espaços (padrão do Prettier: `tabWidth: 2`).
- **Aspas:** o enunciado menciona aspas simples, porém o `.prettierrc`
  fornecido define `singleQuote: false`, e os arquivos originais do
  repositório (`src/` e o bloco de identificação do template) utilizam
  aspas duplas. Como o Prettier é o verificador oficial das convenções e
  o workflow executa `npm run format:check` com essa configuração, a suíte
  segue o `.prettierrc` fornecido, preservando intactos os arquivos
  originais do repositório.

## Validações Adicionais

### Testes de Mutação

Para comprovar que as asserções detectam defeitos reais, e não apenas
percorrem as linhas do código, foram introduzidas alterações deliberadas
(mutantes) em uma cópia temporária de `src/solicitaCartao.js`. Todos os
mutantes foram detectados pela suíte:

| Mutante | Alteração | Testes que falharam |
| --- | --- | --- |
| M1 | `idade < 18` para `idade <= 18` | CT-04 |
| M2 | Remoção de `!Number.isInteger(idade)` | CT-02, CT-03, CE-02 |
| M3 | `renda >= 5000` para `renda > 5000` | CT-11 |
| M4 | `renda >= 1500` para `renda > 1500` | CT-09 |
| M5 | Remoção de `.trim()` | CT-14, CE-05 |
| M6 | Consulta com `nome` em vez de `cpf` | CT-06, CE-07 |
| M7 | Condição de inadimplência invertida | 20 testes |
| M8 | Limite Padrão de `1500` para `1000` | CT-04, CT-09, CT-10, CT-14, CE-03 |

### Independência e Reprodutibilidade

- **Ordem aleatória:** a suíte foi executada com `--randomize` em
  diferentes sementes, sempre com 33 testes aprovados.
- **Simulação do CI:** em um clone limpo do repositório, os passos do
  workflow (`npm install`, `npm test -- --coverage` e
  `npm run format:check`) foram concluídos com sucesso, sem alteração do
  `package-lock.json`.
- **Lockfile versionado:** com o `package-lock.json` no repositório, o
  `npm install` do CI instala as mesmas versões usadas localmente (Jest
  29.7.0 e Prettier 3.10.3), conforme verificado na simulação.

## Observações sobre o Sistema Sob Teste

Comportamentos identificados durante a análise, registrados sem alteração
do código-fonte, que permanece idêntico ao original:

- O parâmetro `nome` não é validado: `null` ou `undefined` geram
  `TypeError` em `nome.trim()`.
- O `cpf` não tem validação de formato; é apenas repassado à consulta.
- Renda negativa ou igual a zero resulta em "Renda insuficiente", sem
  tratamento específico (comportamento documentado pelo CE-04).
- A mesma mensagem "Idade inválida" cobre idade menor que 18 e idade não
  inteira.
