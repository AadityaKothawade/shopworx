<template>
  <v-container fluid>
    <portal to="app-header">
      Missing Serial Number
    </portal>
    <serial-number-entry v-if="!loading" />
    <span v-else>Fetching...</span>
  </v-container>
</template>

<script>
import { mapActions } from 'vuex';
import SerialNumberEntry from '../components/SerialNumberEntry.vue';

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
    SerialNumberEntry,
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
