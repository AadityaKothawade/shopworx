<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('altTesting')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <ALTTesting></ALTTesting>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import ALTTesting from './ALTTesting.vue';

export default {
  name: 'Index',
  components: {
    ALTTesting,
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
