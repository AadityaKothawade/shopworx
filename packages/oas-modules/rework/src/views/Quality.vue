<template>
  <v-container fluid>
    <portal to="app-header">
      {{ isRework ? 'Rework' : 'Scrap' }}
    </portal>
    <quality-entry v-if="!loading" :isRework="isRework" />
    <span v-else>Fetching...</span>
  </v-container>
</template>

<script>
import { mapActions } from 'vuex';
import QualityEntry from '../components/QualityEntry.vue';

export default {
  name: 'Index',
  data() {
    return {
      loading: false,
    };
  },
  async created() {
    this.loading = true;
    await Promise.all([
      this.getBusinessTime(),
      this.fetchDefectReasons(),
    ]);
    this.loading = false;
  },
  components: {
    QualityEntry,
  },
  computed: {
    id() {
      return this.$route.name;
    },
    isRework() {
      return this.id === 'rework';
    },
  },
  methods: {
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('rework', ['fetchDefectReasons']),
  },
};
</script>
