import type { Automato, Production, State, Transition } from '@/types/automato'

function verificar(
  prod: string,
  naoTerminais: string[],
  terminais: string[],
  final: string,
): Transition {
  const [symbol] = prod
  if (symbol === undefined) {
    throw new Error('Produção inválida')
  }

  if (!terminais.includes(symbol)) {
    throw new Error('Símbolo inválido')
  }

  // A → aB leva a B. A → a consome a e leva ao estado final auxiliar.
  let destination = prod.slice(symbol.length).trim()
  if (!destination) {
    destination = final
  } else if (!naoTerminais.includes(destination)) {
    throw new Error('Estado inválido')
  }

  return { symbol, destination }
}

export function gerarAutomato(
  naoTerminais: string[],
  terminais: string[],
  inicial: string,
  final: string,
  producao: Production[],
): Automato {
  const estados = new Map<string, State>()
  for (const id of [inicial, ...naoTerminais, final]) {
    estados.set(id, { id, isInitial: id === inicial, transitions: new Map() })
  }
  const finais = new Set([final])

  for (const p of producao) {
    const state = estados.get(p.nt)
    if (!state || !naoTerminais.includes(p.nt)) {
      throw new Error('Estado inválido: ' + p.nt)
    }

    for (const alternative of p.prod.split('|')) {
      const prod = alternative.replace(/\s+/gu, '')
      // A → ε torna A final, pois a derivação pode terminar sem consumir outro símbolo.
      if (prod === 'ε') {
        finais.add(p.nt)
        continue
      }

      const { symbol, destination } = verificar(prod, naoTerminais, terminais, final)
      const destinations = state.transitions.get(symbol) ?? []
      if (!destinations.includes(destination)) destinations.push(destination)
      state.transitions.set(symbol, destinations)
    }
  }

  return { terminais, naoTerminais, inicial, final, finais, estados: [...estados.values()] }
}
