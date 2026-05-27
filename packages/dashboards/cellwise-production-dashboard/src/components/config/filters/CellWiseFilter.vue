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
  data() {
    return {
      // Initialize dropdown with the current URL value if it exists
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
