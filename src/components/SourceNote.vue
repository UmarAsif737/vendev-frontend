<script setup lang="ts">
import { useData } from '../stores/data'
defineProps<{ text?: string }>()
const data = useData()
</script>

<template>
  <div class="source">
    <span class="connected" style="padding:2px 8px;border-radius:20px"><span class="live"></span>Live</span>
    <span><b>Source:</b> {{ text || 'Vendraw API' }}<template v-if="data.loadedAt"> · loaded {{ data.loadedAt.toLocaleTimeString() }}</template></span>
  </div>
</template>
