<template>
  <div>
    <div>CELL WISE</div>
    <v-select
      outlined
      label="Select Cell"
      clearable
      v-model="cell"
      :items="cells"
      class="basic mt-2"
    >
    </v-select>
  </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'CellWiseFilter',
  computed: {
    ...mapState('cellwiseQualityDashboard', ['cells']),

    cell: {
      get() {
        return this.$route.query.selectedcell || null;
      },
      set(val) {
        const query = { ...this.$route.query };
        if (val) {
          query.selectedcell = val;
        } else {
          delete query.selectedcell;
        }
        if (this.$route.query.selectedcell !== val) {
          this.$router.push({ query }).catch(() => {});
        }
      },
    },
  },
};
</script>
