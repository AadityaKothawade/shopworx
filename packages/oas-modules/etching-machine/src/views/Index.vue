<template>
  <v-container fluid>
    <portal to="app-header">
      {{ $t('etchingMachine') }}
    </portal>
    <v-fade-transition mode="out-in">
      <EtchingMachine />
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState } from 'vuex';
import EtchingMachine from './EtchingMachine.vue';

export default {
  name: 'Index',
  components: {
    EtchingMachine,
  },
  data() {
    return {
    };
  },
  computed: {
    ...mapState('etchingMachine', ['lastRefreshedAt', 'loading']),
    ...mapState('helper', ['selectedAsset', 'assetKey']),
  },
  methods: {
  },
  watch: {},
};
</script>
