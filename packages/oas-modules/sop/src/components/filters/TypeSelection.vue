<template>
  <v-select
    dense
    outlined
    label="Type"
    v-model="selectedType"
    item-text="name"
    item-value="value"
    :items="types"
    prepend-inner-icon="mdi-crosshairs"
    :disabled="!module"
  ></v-select>
</template>

<script>
import {
  mapState,
  mapMutations,
} from 'vuex';

export default {
  name: 'TypeSelection',
  computed: {
    ...mapState('sop', ['types', 'type', 'module']),
    selectedType: {
      get() {
        return this.type;
      },
      set(val) {
        this.setType(val);
      },
    },
  },
  methods: {
    ...mapMutations('sop', ['setType']),
  },
  watch: {
  },
};
</script>
