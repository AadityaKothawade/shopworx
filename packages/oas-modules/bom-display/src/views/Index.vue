<template>
  <v-container fluid>
    <portal to="app-header">
      {{$t('bom')}}
    </portal>
    <bom-table v-if="!loading" />
    <span v-else>{{$t('fetching')}}</span>
  </v-container>
</template>

<script>
import { mapActions } from 'vuex';
import BomTable from '../components/BomTable.vue';

export default {
  name: 'Index',
  components: {
    BomTable,
  },
  data() {
    return {
      loading: false,
    };
  },
  async created() {
    this.loading = true;
    await Promise.all([
      this.getBusinessTime(),
    ]);
    this.loading = false;
  },
  methods: {
    ...mapActions('calendar', ['getBusinessTime']),
  },
};
</script>
