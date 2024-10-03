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
import { mapState, mapMutations } from 'vuex';

const FIELD_NAME = 'machinecell';

export default {
  name: 'CellWiseFilter',
  data() {
    return {
      cell: '',
    };
  },
  computed: {
    ...mapState('shopfloor', ['cells', 'selectedCells']),
    queries() {
      return this.$route.query;
    },
  },
  watch: {
    cell: {
      deep: true,
      handler(val) {
        this.setFilter({
          field: FIELD_NAME,
          value: {
            value: val,
            operation: 'eq',
          },
        });
      },
    },
  },
  methods: {
    ...mapMutations('webApp', ['setFilter']),
  },
};
</script>
