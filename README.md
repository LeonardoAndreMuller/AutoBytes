# AutoBytes — Conversor de Gramática Regular para AFND

Aplicação web que converte uma **Gramática Regular (GR)** em um **Autômato Finito Não Determinístico (AFND)** equivalente, mostrando a tabela de transições e os componentes formais do autômato gerado.

> Trabalho da disciplina de <!-- nome da disciplina -->, <!-- instituição -->, <!-- semestre/ano -->.

## Integrantes

<!-- - Nome 1 -->
<!-- - Nome 2 -->

## Algoritmo de conversão

Dada a gramática **G = (V, T, P, S)**, o AFND **M = (Q, Σ, δ, q₀, F)** é construído assim:

| Componente | Construção |
|---|---|
| **Q** | `V ∪ {qf}`, em que `qf` é um novo estado final |
| **Σ** | `T` |
| **q₀** | `S` |
| **F** | `{qf} ∪ { A ∈ V \| A → ε ∈ P }` |

Regras para a função de transição **δ**:

| Produção em P | Transição gerada |
|---|---|
| `A → aB` | `B ∈ δ(A, a)` |
| `A → a` | `qf ∈ δ(A, a)` |
| `A → ε` | `A` passa a ser estado final |

### Exemplo

Gramática:

```
S → aS | bA
A → bA | b | ε
```

AFND resultante:

- Q = {S, A, qf}
- Σ = {a, b}
- q₀ = S
- F = {A, qf}

| δ | a | b |
|---|---|---|
| → S | {S} | {A} |
| \* A | ∅ | {A, qf} |
| \* qf | ∅ | ∅ |

Linguagem reconhecida: `a*b+`.

## Tecnologias

- [Vue 3](https://vuejs.org/) com Composition API e `<script setup>`
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)

## Requisitos

- Node.js `^22.18.0` ou `>=24.12.0`
- npm

## Como executar

Instale as dependências:

```sh
npm install
```

Rode em modo de desenvolvimento (com hot-reload):

```sh
npm run dev
```

## Como usar

1. Informe as produções da gramática, uma por linha, separando as alternativas com `|`. Por exemplo: `S -> aS | bA`.
2. Use `ε` (ou <!-- símbolo alternativo aceito -->) para a produção vazia.
3. O primeiro não terminal informado é o símbolo inicial.
4. Clique em **Converter** para ver o AFND gerado: os conjuntos Q, Σ, q₀ e F e a tabela de transições.

<!-- Ajuste esta seção conforme a interface implementada. -->
