<template>
  <div>
    <div>Line</div>
    <v-select
      outlined
      label="Select Line"
      clearable
      v-model="currentCell"
      :items="cells"
      class="basic mt-2"
    >
    </v-select>
  </div>
</template>
<script>
import { mapState, mapMutations, mapActions } from 'vuex';

// const FIELD_NAME = 'machinecell';

export default {
  name: 'CellWiseFilter',
  // data() {
  //   // return {
  //   //   cell: '',
  //   // };
  // },
  computed: {
    ...mapState('cylinderblockdashboard', ['cells', 'selectedCell']),
    queries() {
      return this.$route.query;
    },
    currentCell: {
      get() {
        return this.selectedCell;
      },
      set(cell) {
        this.setCell(cell);
      },
    },
  },
  // watch: {
  //   cell: {
  //     deep: true,
  //     handler(val) {
  //       this.setFilter({
  //         field: FIELD_NAME,
  //         value: {
  //           value: val,
  //           operation: 'eq',
  //         },
  //       });
  //     },
  //   },
  // },
  methods: {
    ...mapMutations('cylinderblockdashboard', ['setSelectedCell']),
    ...mapActions('cylinderblockdashboard', ['fetchDashboardData']),
    async setCell(cell) {
      let storageData = localStorage.getItem('cylinder-block-dashboard');
      if (storageData !== null && storageData !== '') {
        storageData = {
          ...JSON.parse(storageData),
          cell,
        };
      } else {
        storageData = { cell };
      }
      localStorage.setItem('cylinder-block-dashboard', JSON.stringify(storageData));
      const query = {
        ...this.queries,
        cell,
      };
      this.$router.replace({ query }).catch(() => { });
      this.setSelectedCell(cell);
      await this.fetchDashboardData();
    },
  },
};
</script>
