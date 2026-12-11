<script setup lang="ts">
defineProps<{ phase: string; title: string; points: string[]; note?: string }>()
</script>

<template>
  <div class="roadmap">
    <span class="phase-tag" :class="{ p2: phase !== 'Phase 1' }">{{ phase }}</span>
    <h3>{{ title }}</h3>
    <slot />
    <ul>
      <li v-for="p in points" :key="p">{{ p }}</li>
    </ul>
    <p v-if="note" class="source" style="margin-top:14px">{{ note }}</p>
  </div>
</template>
