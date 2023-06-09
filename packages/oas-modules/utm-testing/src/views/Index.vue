<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('utmTesting')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <UTMTesting></UTMTesting>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import UTMTesting from './UTMTesting.vue';

export default {
  name: 'Index',
  components: {
    UTMTesting,
  },
  data() {
    return {
    };
  },
  computed: {
    ...mapState('checklist', ['lastRefreshedAt', 'loading']),
    ...mapState('helper', ['selectedAsset', 'assetKey']),
  },
  methods: {
    ...mapActions('checklist', ['fetchPlans']),
    ...mapMutations('checklist', []),
  },
  watch: {},
};
</script>
