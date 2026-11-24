export interface Transition {
  from: string
  to: string
  symbol: string
}

export interface Automaton {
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

function parseProduction(line: string, states: string[], alphabet: string[], number: number) {
  const [left, right, ...extra] = line.split(productionArrow).map((part) => part.trim())
  if (!left || !states.includes(left) || !right || extra.length) {
    throw new Error(
      `Produção ${number} inválida. Use um não-terminal seguido de → e das alternativas.`,
    )
  }

  const alternatives = right.split('|').map((alternative) => {
    const production = alternative.replace(/\s+/gu, '')
    if (production === 'ε') return null

    const symbol = [...production][0]
    const suffix = symbol ? production.slice(symbol.length) : ''
    if (!symbol || !alphabet.includes(symbol) || (suffix && !states.includes(suffix))) {
      throw new Error(
        `Alternativa “${alternative.trim()}” inválida na produção ${number}. Use aB, a ou ε.`,
      )
    }
    return { symbol, suffix }
  })

  return { left, alternatives }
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

  let final = 'F'
  while (states.includes(final)) final += '′'
  const finals = new Set([final])
  const transitions: Transition[] = []
  const seen = new Set<string>()
  const lines = rules.split(/\r?\n/u).filter((line) => line.trim())
  let productionCount = 0

  for (const [index, line] of lines.entries()) {
    const { left, alternatives } = parseProduction(line, states, alphabet, index + 1)

    for (const alternative of alternatives) {
      if (!alternative) {
        finals.add(left)
        continue
      }
      const { symbol, suffix } = alternative
      const to = suffix || final
      const key = JSON.stringify([left, symbol, to])
      if (!seen.has(key)) {
        transitions.push({ from: left, to, symbol })
        seen.add(key)
      }
      productionCount++
    }
  }

  if (!lines.length) throw new Error('Informe pelo menos uma produção.')
  return {
    states: [initial, ...states.filter((state) => state !== initial), final],
    alphabet,
    initial,
    finals,
    transitions,
    productionCount,
  }
}

export function simulateWord(automaton: Automaton, word: string): SimulationStep[] {
  let states = new Set([automaton.initial])
  return [...word].map((symbol) => {
    const transitions = automaton.transitions.filter(
      (transition) => transition.symbol === symbol && states.has(transition.from),
    )
    states = new Set(transitions.map((transition) => transition.to))
    return { symbol, states, transitions }
  })
}
