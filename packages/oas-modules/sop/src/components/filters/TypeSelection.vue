<template>
  <v-select
    dense
    outlined
    :label="$t('sopView.type')"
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
  data() {
    return {
      types: [{
        name: this.$t('sopView.machine-wise-parts'),
        value: 'machine-wise-parts',
      }, {
        name: this.$t('sopView.machines-sub-machines'),
        value: 'machines-sub-machines',
      }, {
        name: this.$t('sopView.machines'),
        value: 'machines',
      }, {
        name: this.$t('sopView.parts'),
        value: 'parts',
      }, {
        name: this.$t('sopView.general'),
        value: 'general',
      }],
    };
  },
  computed: {
    ...mapState('sop', ['type', 'module']),
    selectedType: {
      get() {
        return this.type;
      },
      set(val) {
        this.setType(val);
      },
    },
  },
  mounted() {
    this.selectedType = localStorage.getItem('type');
  },
  methods: {
    ...mapMutations('sop', ['setType']),
  },
  watch: {
    selectedType(val) {
      localStorage.setItem('type', val);
    },
  },
};
</script>
