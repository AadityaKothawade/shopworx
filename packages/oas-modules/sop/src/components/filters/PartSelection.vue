<template>
  <v-select
    dense
    outlined
    :label="$t('sopView.part')"
    v-model="selectedPart"
    :items="partList"
    item-text="partname"
    item-value="partname"
    prepend-inner-icon="mdi-crosshairs"
    :loading="loading"
  ></v-select>
</template>

<script>
import {
  mapState,
  mapMutations,
  mapGetters,
  mapActions,
} from 'vuex';

export default {
  name: 'PartSelection',
  data() {
    return {
      loading: false,
      onloadm: true,
      onloadt: true,
    };
  },
  computed: {
    ...mapGetters('sop', ['partList']),
    ...mapState('sop', ['part', 'parts', 'type', 'machine']),
    selectedPart: {
      get() {
        return this.part;
      },
      set(part) {
        this.setPart(part);
      },
    },
  },
  async mounted() {
    this.loading = true;
    await this.fetchParts();
    this.selectedPart = localStorage.getItem('part');
    this.loading = false;
  },
  methods: {
    ...mapMutations('sop', ['setPart']),
    ...mapActions('sop', ['fetchParts']),
  },
  watch: {
    type() {
      if (!this.onloadt) {
        this.setPart(null);
      }
      this.onloadt = false;
    },
    machine() {
      if (!this.onloadm) {
        this.setPart(null);
      }
      this.onloadm = false;
    },
    selectedPart(val) {
      localStorage.setItem('part', val);
    },
  },
  beforeDestroy() {
    this.setPart(null);
  },
};
</script>
