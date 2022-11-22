<template>
  <v-row :style="`padding: calc(${scale} * 0.2rem) calc(${scale} * 0.4rem);`">
    <v-col cols="2" class="px-1">
      <machine-card />
    </v-col>
    <v-col cols="2" class="px-1">
      <machine-card />
    </v-col>
    <v-col cols="2" class="px-1">
      <machine-card />
    </v-col>
    <v-col cols="2" class="px-1">
      <machine-card />
    </v-col>
    <v-col cols="2" class="px-1">
      <machine-card />
    </v-col>
    <v-col cols="2" class="px-1">
      <machine-card />
    </v-col>
  </v-row>
</template>

<script>
import MachineCard from './MachineCard.vue';

export default {
  name: 'MachineDetails',
  components: {
    MachineCard,
  },
  props: {
    machine: {
      type: Object,
    },
    scale: {
      type: Number,
      default: 1,
    },
  },
  data() {
    return {};
  },
  computed: {},
  watch: {},
  mounted() {},
  methods: {},
};
</script>
<style lang="scss" scoped>
.w-full {
  width: 100%;
}
.h-full {
  height: 100%;
}
</style>
