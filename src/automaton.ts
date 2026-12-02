import { gerarAutomato } from './services/gerarAutomato'
import { percorrerPassos } from './services/percorrerAutomato'
import type { Automato } from './types/automato'

export interface Transition {
  from: string
  to: string
  symbol: string
}

export interface Automaton {
  model: Automato
  states: string[]
  alphabet: string[]
  initial: string
  finals: Set<string>
  transitions: Transition[]
  productionCount: number
}

export interface SimulationStep {
  symbol: string
  states: Set<string>
  transitions: Transition[]
}

function symbols(value: string) {
  return [...new Set(value.split(/[,\s]+/u).filter(Boolean))]
}

const productionArrow = /→|->/u

function parseProduction(line: string, states: string[], number: number) {
  const [left, right, ...extra] = line.split(productionArrow).map((part) => part.trim())
  if (!left || !states.includes(left) || !right || extra.length) {
    throw new Error(
      `Produção ${number} inválida. Use um não-terminal seguido de → e das alternativas.`,
    )
  }

  return { nt: left, prod: right }
}

export function isCompleteProduction(line: string) {
  if (/[\r\n]/u.test(line)) return false
  const [left, right, ...extra] = line.split(productionArrow).map((part) => part.trim())
  return Boolean(
    left &&
    /^[^\s,|]+$/u.test(left) &&
    right &&
    !extra.length &&
    right.split('|').every((alternative) => alternative.trim()),
  )
}

export function convertGrammar(
  variables: string,
  terminals: string,
  start: string,
  rules: string,
): Automaton {
  const states = symbols(variables)
  const alphabet = symbols(terminals)
  const initial = start.trim()
  if (!states.includes(initial)) {
    throw new Error('Informe um símbolo inicial presente nos não-terminais.')
  }
  if (
    alphabet.some(
      (symbol) => [...symbol].length !== 1 || /[ε|→]/u.test(symbol) || states.includes(symbol),
    )
  ) {
    throw new Error('Use terminais de um caractere, distintos dos não-terminais e dos separadores.')
  }

  // Reserva um estado final auxiliar sem colidir com os não-terminais da gramática.
  let final = 'F'
  while (states.includes(final)) final += '′'
  const lines = rules.split(/\r?\n/u).filter((line) => line.trim())
  if (!lines.length) throw new Error('Informe pelo menos uma produção.')

  const productions = lines.map((line, index) => parseProduction(line, states, index + 1))
  const model = gerarAutomato(states, alphabet, initial, final, productions)
  const transitions = model.estados.flatMap(({ id: from, transitions }) =>
    [...transitions].flatMap(([symbol, destinations]) =>
      destinations.map((to) => ({ from, to, symbol })),
    ),
  )
  const productionCount = productions
    .flatMap(({ prod }) => prod.split('|'))
    .filter((alternative) => alternative.trim() !== 'ε').length

  return {
    model,
    states: model.estados.map(({ id }) => id),
    alphabet: model.terminais,
    initial: model.inicial,
    finals: model.finais ?? new Set([model.final]),
    transitions,
    productionCount,
  }
}

export function simulateWord(automaton: Automaton, word: string): SimulationStep[] {
  return [...percorrerPassos(automaton.model, word)]
}
