<template>
  <div
    class="d-flex align-center justify-space-between machineinfo"
    :style="`height: ${(10/100) * height}px;`"
  >
      <div
        style="font-weight: 600;"
        :style="`font-size: calc(${scale} * 1.3rem)`"
      >
      {{ station.machinename }}
    </div>
    <div
      :style="`font-size: calc(${scale} * 1.3rem)`"
      class="d-flex justify-space-between align-center"
    >
      <div class="mr-3">
        {{ station.partName }}
      </div>
      <div v-if="planedQty">
        <span>{{ producedQty }} / {{ planedQty }}</span>
      </div>
      <div v-else>No in Progress Plan</div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'StationInfo',
  props: ['height', 'scale', 'station', 'planedQty', 'producedQty'],
};
</script>
