import type { Automato } from '@/types/automato'

export function estadoFinal(automato: Automato, estado: string): boolean {
  return automato.finais?.has(estado) ?? estado === automato.final
}

export function* percorrerPassos(
  automato: Automato,
  expressao: Iterable<string>,
  inicial = automato.inicial,
  validarSimbolos = false,
) {
  const estados = new Map(automato.estados.map((estado) => [estado.id, estado]))
  let ativos = new Set([inicial])

  for (const symbol of expressao) {
    // No AFND, o mesmo símbolo pode levar a vários destinos a partir dos estados ativos.
    const transitions: { from: string; to: string; symbol: string }[] = []
    for (const from of ativos) {
      if (from === automato.final) continue
      const estado = estados.get(from)
      if (validarSimbolos && !estado) throw new Error('Estado não encontrado: ' + from)
      if (validarSimbolos && !automato.terminais.includes(symbol) && symbol !== ' ') {
        throw new Error(`O símbolo ("${symbol}") não está nos terminais`)
      }
      for (const to of estado?.transitions.get(symbol) ?? []) {
        transitions.push({ from, to, symbol })
      }
    }
    // Os destinos distintos formam o conjunto de estados ativos para o próximo símbolo.
    ativos = new Set(transitions.map(({ to }) => to))
    yield { symbol, states: ativos, transitions }
  }
}

export function testarExpressao(estadoId: string, automato: Automato, expressao: string[]): boolean {
  let ativos = new Set([estadoId])
  for (const passo of percorrerPassos(automato, expressao, estadoId, true)) {
    ativos = passo.states
    if (!ativos.size) return false
  }
  // Após consumir a palavra, basta que um dos estados alcançados seja final.
  return [...ativos].some((estado) => estadoFinal(automato, estado))
}

export function percorrerAutomato(automato: Automato, expressao: string): boolean {
  return testarExpressao(automato.inicial, automato, [...expressao])
}
