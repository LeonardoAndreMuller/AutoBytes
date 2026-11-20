import type { Automato } from '@/types/automato'

function verificaSimbolo(simbolo: string, automato: Automato): boolean {
  return automato.terminais.includes(simbolo)
}

export function testarExpressao(estadoId: string, automato: Automato, expressao: string[]): boolean {
  const [simbolo, ...resto] = expressao

  if (simbolo === undefined) {
    return estadoId === automato.final
  }

  // O estado final não possui transições: sobrou entrada, então rejeita
  if (estadoId === automato.final) {
    return false
  }

  const estadoAtual = automato.estados.find((estado) => estado.id === estadoId)

  if (estadoAtual === undefined) {
    throw new Error('Estado não encontrado: ' + estadoId)
  }

  if (!verificaSimbolo(simbolo, automato) && simbolo !== ' ') {
    throw new Error(`O símbolo ("${simbolo}") não está nos terminais`)
  }

  const destinos = estadoAtual.transitions.get(simbolo)

  if (!destinos || destinos.length === 0) {
    return false
  }

  return destinos.some((destino) => testarExpressao(destino, automato, resto))
}

export function percorrerAutomato(automato: Automato, expressao: string): boolean {
  return testarExpressao(automato.inicial, automato, expressao.split(''))
}
