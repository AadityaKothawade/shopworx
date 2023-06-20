<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('delayObservation')}}
        <v-tooltip bottom>
          <template #activator="{ on, attrs }">
            <v-btn
              icon
              v-on="on"
              v-bind="attrs"
              :disabled="loading"
              @click="fetchPlans({key: assetKey, value: selectedAsset}, 'assetKey')"
            >
              <v-icon>mdi-refresh</v-icon>
            </v-btn>
          </template>
          {{ $t('clickToRefresh') }}
        </v-tooltip>
        <v-btn
          text
          class="text-none px-0 mr-2"
          disabled
        >
          {{$t('lastRefreshed')}}: {{ lastRefreshedAt }}
        </v-btn>
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <router-view/>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapActions } from 'vuex';
// import Plans from './Plans.vue';

export default {
  name: 'Index',
  components: {
  },
  computed: {
    ...mapState('delay-observation', ['lastRefreshedAt', 'loading']),
    ...mapState('helper', ['selectedAsset', 'assetKey']),
  },
  methods: {
    ...mapActions('delay-observation', ['fetchPlans']),
  },
  watch: {},
};
</script>
