<script setup lang="ts">
import RoadmapCard from '../components/RoadmapCard.vue'
defineProps<{ feature: 'build' | 'directory' }>()
</script>

<template>
  <template v-if="feature === 'build'">
    <div class="page-head"><div><div class="eyebrow">Evaluate</div><h1>What can I build?</h1><p>Property feasibility for any US address.</p></div></div>
    <RoadmapCard phase="Phase 2" title="AI property assessment" :points="['Parcel boundaries, acreage, zoning and general plan', 'Permitted uses, density, height, setbacks and parking', 'State housing legislation and by-right paths', 'Every finding cited with its source and check date', 'Tuned on your San Diego and Placer County test sites']" />
  </template>
  <template v-else>
    <div class="page-head"><div><div class="eyebrow">Deliver</div><h1>Consultant Directory</h1><p>Find consultants already working on Vendraw.</p></div></div>
    <RoadmapCard phase="Phase 4" title="Consultant marketplace" :points="['Searchable directory of Vendraw consultants', 'Firm profiles, disciplines, coverage and experience', 'Recommendations based on project needs', 'Open RFPs and ratings from completed engagements']" />
  </template>
</template>
