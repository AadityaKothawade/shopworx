<template>
  <v-container fluid>
    <portal to="app-header">
      Rejection
    </portal>
    <rejection-entry v-if="!loading" />
    <span v-else>Fetching...</span>
  </v-container>
</template>

<script>
import { mapActions } from 'vuex';
import RejectionEntry from '../components/RejectionEntry.vue';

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
    ]);
    this.loading = false;
  },
  components: {
    RejectionEntry,
  },
  computed: {
    id() {
      return this.$route.name;
    },
  },
  methods: {
    ...mapActions('calendar', ['getBusinessTime']),
  },
};
</script>
