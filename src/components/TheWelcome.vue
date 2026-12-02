<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { convertGrammar, isCompleteProduction, simulateWord } from '../automaton'
import type { Automaton, SimulationStep } from '../automaton'
import AutomatonGraph from './AutomatonGraph.vue'

const variables = ref('S, B')
const terminals = ref('0, 1')
const initial = ref('S')
const rules = ref(['S → 0B', 'B → 0B | 1S | 0'])
const draftRule = ref('')
const canAddRule = computed(() => isCompleteProduction(draftRule.value))
const word = ref('00')
const error = ref('')
const automaton = shallowRef<Automaton>()
const steps = shallowRef<SimulationStep[]>([])
const position = ref(0)
const started = ref(false)
const currentStep = computed(() => steps.value[position.value - 1])
const initialState = computed(() => automaton.value?.initial ?? '')
const currentStates = computed(() => currentStep.value?.states ?? new Set([initialState.value]))
const finished = computed(() => started.value && position.value === steps.value.length)
const accepted = computed(() =>
  [...currentStates.value].some((state) => automaton.value?.finals.has(state)),
)

function resetSimulation() {
  started.value = false
  position.value = 0
  steps.value = []
}

function addRule() {
  if (!canAddRule.value) return
  rules.value.push(draftRule.value.trim())
  draftRule.value = ''
}

function removeLastRule() {
  rules.value.pop()
  error.value = ''
}

function generate() {
  resetSimulation()
  automaton.value = undefined
  error.value = ''
  try {
    automaton.value = convertGrammar(
      variables.value,
      terminals.value,
      initial.value,
      rules.value.join('\n'),
    )
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Não foi possível converter a gramática.'
  }
}

function clear() {
  variables.value = ''
  terminals.value = ''
  initial.value = ''
  rules.value = []
  draftRule.value = ''
  word.value = ''
  error.value = ''
  automaton.value = undefined
  resetSimulation()
}

function startSimulation() {
  if (!automaton.value || started.value) return
  // O diagrama usa o passo selecionado para destacar transições e estados alcançados.
  steps.value = simulateWord(automaton.value, word.value)
  position.value = Math.min(1, steps.value.length)
  started.value = true
}
</script>

<template>
  <div class="workspace">
    <header>
      <h1>Conversor de Gramática Regular para AFND</h1>
      <p>Da gramática ao autômato, passo a passo.</p>
    </header>

    <div class="panels">
      <v-card class="panel grammar" flat tag="section" aria-labelledby="grammar-title">
        <h2 id="grammar-title">Sua gramática</h2>
        <p>Defina os símbolos e as produções.</p>

        <form class="grammar-form" @submit.prevent="generate">
          <div class="field">
            <label for="variables">Não-terminais</label>
            <v-text-field
              id="variables"
              v-model="variables"
              variant="outlined"
              density="compact"
              hide-details
            />
          </div>
          <div class="field">
            <label for="terminals">Terminais</label>
            <v-text-field
              id="terminals"
              v-model="terminals"
              variant="outlined"
              density="compact"
              hide-details
            />
          </div>
          <div class="field">
            <label for="initial">Símbolo inicial</label>
            <v-text-field
              id="initial"
              v-model="initial"
              variant="outlined"
              density="compact"
              hide-details
            />
          </div>
          <div class="field">
            <label for="draft-rule">Produções</label>
            <v-text-field
              id="draft-rule"
              v-model="draftRule"
              class="production-input"
              placeholder="Digite a produção"
              variant="outlined"
              density="compact"
              hide-details
              aria-describedby="rules-help"
              @keydown.enter.prevent="addRule"
            >
              <template #append-inner>
                <v-btn
                  class="primary-action"
                  variant="flat"
                  type="button"
                  :disabled="!canAddRule"
                  @click="addRule"
                >
                  Adicionar
                </v-btn>
              </template>
            </v-text-field>
            <p id="rules-help" class="field-help">
              Digite uma produção por linha. Use → ou -&gt; para separar os lados.
            </p>
            <div class="production-list">
              <ul v-if="rules.length" aria-label="Produções adicionadas">
                <li v-for="(rule, index) in rules" :key="index">{{ rule }}</li>
              </ul>
              <p v-else>Nenhuma produção adicionada.</p>
              <v-btn
                class="remove-rule"
                variant="outlined"
                type="button"
                title="Remover última produção"
                aria-label="Remover última produção"
                :disabled="!rules.length"
                @click="removeLastRule"
              >
                <svg
                  aria-hidden="true"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M4 7h16m-14 0 1 13h10l1-13M9 7V4h6v3m-5 3v7m4-7v7" />
                </svg>
              </v-btn>
            </div>
          </div>
          <p v-if="error" class="error-text" role="alert">{{ error }}</p>
          <div class="grammar-actions">
            <v-btn class="primary-action" variant="flat" type="submit"
              >Gerar autômato <span aria-hidden="true">→</span></v-btn
            >
            <v-btn class="secondary-action" variant="outlined" type="button" @click="clear"
              >Limpar</v-btn
            >
          </div>
        </form>
      </v-card>

      <div class="results">
        <v-card class="panel visualization" flat tag="section" aria-labelledby="graph-title">
          <h2 id="graph-title">Visualização do autômato</h2>
          <template v-if="automaton">
            <div class="graph-area">
              <AutomatonGraph :automaton="automaton" :step="currentStep" :started="started" />
            </div>
            <div class="legend">
              <span><span aria-hidden="true">○</span> Estado</span>
              <span><span aria-hidden="true">◎</span> Final</span>
              <span><span aria-hidden="true">→</span> Transição</span>
            </div>
          </template>
          <div v-else class="empty">
            <div class="placeholder-state" aria-hidden="true">{{ initial.trim() || 'S' }}</div>
            <h3>Seu autômato aparecerá aqui</h3>
            <p>Preencha a gramática e clique em Gerar autômato.</p>
          </div>
        </v-card>

        <v-card class="panel summary" flat tag="section" aria-labelledby="conversion-title">
          <div aria-live="polite">
            <h3 id="conversion-title">
              {{
                started
                  ? 'Simulação da palavra'
                  : automaton
                    ? 'Conversão concluída'
                    : 'Aguardando gramática'
              }}
            </h3>
            <p v-if="started">
              Passo {{ position }} de {{ steps.length }}
              <template v-if="currentStep"> · Símbolo lido: {{ currentStep.symbol }}</template>
              · {{ currentStates.size > 1 ? 'Estados atuais' : 'Estado atual' }}:
              {{ [...currentStates].join(', ') || '∅' }}
            </p>
            <p v-else-if="automaton">
              {{
                automaton.productionCount === 1
                  ? '1 produção convertida em transição.'
                  : automaton.productionCount + ' produções convertidas em transições.'
              }}
              <template v-if="automaton.finals.size > 1">
                Produções com ε definem estados finais.</template
              >
            </p>
            <p v-else>A conversão e a simulação serão exibidas nesta área.</p>
          </div>

          <form
            v-if="automaton"
            class="word-controls"
            :class="{ 'word-controls--running': started }"
            @submit.prevent="startSimulation"
          >
            <v-text-field
              v-model="word"
              aria-label="Palavra para simular"
              variant="outlined"
              density="compact"
              hide-details
              :readonly="started"
            />
            <template v-if="started">
              <v-btn
                class="secondary-action"
                variant="outlined"
                type="button"
                :disabled="position === 0"
                @click="position--"
                >← Anterior</v-btn
              >
              <v-btn
                class="primary-action"
                variant="flat"
                type="button"
                :disabled="finished"
                @click="position++"
                >Próximo →</v-btn
              >
              <v-btn
                class="secondary-action"
                variant="outlined"
                type="button"
                @click="resetSimulation"
                >Reiniciar</v-btn
              >
              <span class="status" :class="{ accepted: finished && accepted }" role="status">
                <span class="status-dot" aria-hidden="true"></span
                >{{
                  finished ? (accepted ? 'Palavra aceita' : 'Palavra rejeitada') : 'Em execução'
                }}
              </span>
            </template>
            <template v-else>
              <v-btn class="primary-action" variant="flat" type="submit"
                >Simular palavra <span aria-hidden="true">→</span></v-btn
              >
              <p>Digite uma palavra para testar o AFND.</p>
            </template>
          </form>
          <p v-else class="workflow">Entrada <span>→</span> Conversão <span>→</span> Simulação</p>
        </v-card>
      </div>
    </div>
  </div>
</template>

<style scoped src="./converter.css"></style>
