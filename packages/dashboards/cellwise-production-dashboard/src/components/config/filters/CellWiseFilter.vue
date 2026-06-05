<template>
  <div>
    <div class="subtitle-2 font-weight-medium text-uppercase mb-3">Cell Wise</div>
    <v-select
      v-model="cell"
      :items="cells"
      label="Select Cell"
      outlined
      dense
      clearable
      hide-details
      no-data-text="No data available"
    ></v-select>
  </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'CellWiseFilter',
  data() {
    return {
      cell: this.$route.query.selectedcell || '',
    };
  },
  computed: {
    ...mapState('cellwiseProductionDashboard', ['cells']),
  },
  watch: {
    cell(val) {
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
};
</script>
