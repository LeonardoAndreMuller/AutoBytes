import type { Automato, Production, State, Transition } from '@/types/automato'

function verificar(
  prod: string,
  naoTerminais: string[],
  terminais: string[],
  final: string,
): Transition {
  const symbol = prod[0]
  let destination = prod.slice(1).trim()

  if (symbol === undefined) {
    throw new Error('Produção inválida')
  }

  if (!terminais.includes(symbol)) {
    throw new Error('Símbolo inválido')
  }

  if (!destination) {
    destination = final
  } else if (destination.length !== 1 || !naoTerminais.includes(destination)) {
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
  const estados: State[] = []

  for (const p of producao) {
    const state: State = { id: p.nt, isInitial: p.nt === inicial, transitions: new Map() }

    for (let prod of p.prod.split('|')) {
      prod = prod.trim()

      const transition = verificar(prod, naoTerminais, terminais, final)

      if (!state.transitions.has(transition.symbol)) {
        state.transitions.set(transition.symbol, [])
      }
      state.transitions.get(transition.symbol)!.push(transition.destination)
    }
    estados.push(state)
  }

  return { terminais, naoTerminais, inicial, final, estados }
}
