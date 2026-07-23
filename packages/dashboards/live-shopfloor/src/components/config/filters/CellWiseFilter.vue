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
import { mapState, mapMutations, mapGetters } from 'vuex';

const FIELD_NAME = 'machinecell';

export default {
  name: 'CellWiseFilter',
  data() {
    return {
      cell: '',
    };
  },
  created() {
    this.setCellFromFilter();
  },
  computed: {
    ...mapState('shopfloor', ['cells']),
    ...mapGetters('webApp', ['filters']),
    filter() {
      return this.filters && this.filters[FIELD_NAME];
    },
    queries() {
      return this.$route.query;
    },
  },
  watch: {
    filter: {
      deep: true,
      handler() {
        this.setCellFromFilter();
      },
    },
    cell: {
      deep: true,
      handler(val) {
        if (this.filter && this.filter.value === val) {
          return;
        }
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
    setCellFromFilter() {
      this.cell = this.filter && this.filter.value ? this.filter.value : '';
    },
  },
};
</script>
