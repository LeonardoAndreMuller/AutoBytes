export interface Transition {
  symbol: string
  destination: string
}

export interface State {
  id: string
  isInitial: boolean
  transitions: Map<string, string[]>
}

export interface Automato {
  inicial: string
  final: string
  finais?: Set<string>
  terminais: string[]
  naoTerminais: string[]
  estados: State[]
}

export interface Production {
  nt: string
  prod: string
}
