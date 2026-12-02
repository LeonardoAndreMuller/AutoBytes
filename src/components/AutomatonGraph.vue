<script setup lang="ts">
import { computed, useId } from 'vue'
import type { Automaton, SimulationStep, Transition } from '../automaton'

const props = defineProps<{
  automaton: Automaton
  step?: SimulationStep
  started: boolean
}>()
const id = useId()
const width = computed(() => 290 + (props.automaton.states.length - 1) * 166)
const radius = 26
const baseline = 182
const initialX = 145

const edges = computed(() => {
  const groups = new Map<string, Transition[]>()
  for (const transition of props.automaton.transitions) {
    const key = JSON.stringify([transition.from, transition.to])
    const group = groups.get(key) ?? []
    group.push(transition)
    groups.set(key, group)
  }

  return [...groups.values()].flatMap((group) => {
    const first = group[0]
    if (!first) return []
    const from = props.automaton.states.indexOf(first.from)
    const to = props.automaton.states.indexOf(first.to)
    const x = initialX + from * 166
    const target = initialX + to * 166
    const center = (x + target) / 2
    // O diagrama e a simulação criam objetos distintos para a mesma transição.
    const active = props.step?.transitions.some(
      ({ from, to, symbol }) =>
        from === first.from &&
        to === first.to &&
        group.some((transition) => transition.symbol === symbol),
    ) ?? false
    const label = group.map((transition) => transition.symbol).join(', ')
    if (from === to) {
      return [
        {
          group,
          label,
          active,
          x: x + 8,
          y: 96,
          path: `M ${x - 4} 156 C ${x - 45} 97 ${x + 51} 97 ${x + 14} 155`,
        },
      ]
    }
    if (to === from + 1) {
      return [
        {
          group,
          label,
          active,
          x: center,
          y: 172,
          path: `M ${x + radius} ${baseline} H ${target - radius}`,
        },
      ]
    }
    const backwards = to < from
    const edgeY = backwards ? 153 : 210
    const control = backwards
      ? 85 - Math.min(from - to - 1, 3) * 17
      : 271 + Math.min(to - from - 2, 2) * 13
    const inset = Math.abs(target - x) * 0.25
    const direction = backwards ? -1 : 1
    return [
      {
        group,
        label,
        active,
        x: center,
        y: (edgeY + control * 3) / 4 + (backwards ? -3 : 15),
        path: `M ${x + direction * 12} ${edgeY} C ${x + direction * inset} ${control} ${target - direction * inset} ${control} ${target - direction * 12} ${edgeY}`,
      },
    ]
  })
})
</script>

<template>
  <div class="graph-scroll">
    <svg
      class="graph"
      :style="{ minWidth: automaton.states.length > 4 ? width * 0.75 + 'px' : undefined }"
      :viewBox="`0 0 ${width} 300`"
      role="img"
      :aria-labelledby="`${id}-title ${id}-description`"
    >
      <title :id="`${id}-title`">Diagrama do autômato</title>
      <desc :id="`${id}-description`">
        Estado inicial {{ automaton.initial }}. Estados finais
        {{ [...automaton.finals].join(', ') }}.
        {{
          automaton.transitions
            .map(({ from, to, symbol }) => `${from} vai para ${to} com ${symbol}.`)
            .join(' ')
        }}
      </desc>
      <defs>
        <marker
          v-for="kind in ['normal', 'active']"
          :id="`${id}-${kind}`"
          :key="kind"
          viewBox="0 0 10 12"
          refX="9"
          refY="6"
          markerWidth="10"
          markerHeight="12"
          markerUnits="userSpaceOnUse"
          orient="auto"
        >
          <path
            d="M 1 1 L 9 6 L 1 11"
            fill="none"
            :stroke="kind === 'active' ? '#ff6265' : '#a7aab4'"
            stroke-width="1.5"
          />
        </marker>
      </defs>

      <path
        class="edge"
        :d="`M 46 ${baseline} H ${initialX - radius}`"
        :marker-end="`url(#${id}-normal)`"
      />
      <g v-for="edge in edges" :key="edge.path">
        <path
          class="edge"
          :class="{ active: edge.active }"
          :d="edge.path"
          :marker-end="`url(#${id}-${edge.active ? 'active' : 'normal'})`"
        />
        <text :x="edge.x" :y="edge.y">{{ edge.label }}</text>
      </g>
      <g
        v-for="(state, index) in automaton.states"
        :key="state"
        :transform="`translate(${initialX + index * 166}, ${baseline})`"
        :class="{
          current: started && (step ? step.states.has(state) : state === automaton.initial),
        }"
      >
        <circle :r="radius" />
        <circle v-if="automaton.finals.has(state)" r="21" />
        <text y="1" dominant-baseline="middle">{{ state }}</text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.graph-scroll {
  width: 100%;
  overflow-x: auto;
}
.graph {
  display: block;
  width: 100%;
  height: clamp(150px, 33dvh, 265px);
}
.edge {
  fill: none;
  stroke: #a7aab4;
  stroke-width: 1.5;
}
.edge.active {
  stroke: #ff6265;
  stroke-width: 2.3;
}
circle {
  fill: #15171b;
  stroke: #e1e2e6;
  stroke-width: 1.5;
}
.current circle {
  fill: #3b2326;
  stroke: #ff6265;
  stroke-width: 2.3;
}
text {
  fill: #efefef;
  text-anchor: middle;
  font-size: 13px;
  font-weight: 600;
}
</style>
