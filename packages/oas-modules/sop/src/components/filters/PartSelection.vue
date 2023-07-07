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
    this.loading = false;
  },
  methods: {
    ...mapMutations('sop', ['setPart']),
    ...mapActions('sop', ['fetchParts']),
  },
  watch: {
    type() {
      this.setPart(null);
    },
    machine() {
      this.setPart(null);
    },
  },
  beforeDestroy() {
    this.setPart(null);
  },
};
</script>
