<template>
  <v-container fluid>
    <portal to="app-header">
      {{$t('bomDisplay.bom')}}
    </portal>
    <bom-table v-if="!loading" />
    <span v-else>{{$t('bomDisplay.fetching')}}</span>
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
    const appId = localStorage.getItem('appId');
    await this.getSchemaAndLabel(appId);
    this.loading = false;
  },
  methods: {
    ...mapActions('helper', ['getSchemaAndLabel']),
  },
};
</script>
