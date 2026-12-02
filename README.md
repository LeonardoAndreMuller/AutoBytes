# AutoBytes — Conversor de Gramática Regular para AFND

Aplicação web que converte uma **Gramática Regular (GR)** linear à direita em um **Autômato Finito Não Determinístico (AFND)** equivalente. A interface mostra o diagrama do autômato e destaca as transições e os estados alcançados a cada passo da simulação.

> Trabalho da disciplina de Linguagens formais e compiladores.

## Integrantes

#### Leonardo Müller
#### Lucas Garth
#### Gabriel Schwerz
#### Heloiza Dettenborn
#### Alan Werner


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
- Vuetify 3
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

1. Preencha os não-terminais, os terminais de um caractere e o símbolo inicial.
2. Informe uma produção por linha. Use `→` ou `->` para separar os lados, `|` para separar alternativas e `ε` para a produção vazia.
3. Clique em **Gerar autômato** para ver o diagrama.
4. Clique em **Simular palavra** para acompanhar a leitura. Use **Anterior** e **Próximo** para navegar. Deixe o campo vazio para simular a palavra vazia.
