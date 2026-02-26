<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{ $t('generateDispenserNumber.title')}}
        <v-tooltip bottom>
          <template #activator="{ on, attrs }">
            <v-btn
              icon
              v-on="on"
              v-bind="attrs"
              :disabled="loading"
              @click="setDispenserNumber(null)"
            >
              <v-icon>mdi-refresh</v-icon>
            </v-btn>
          </template>
          {{ $t('generateDispenserNumber.clickToRefresh')}}
        </v-tooltip>
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <generate></generate>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import Generate from './Generate.vue';

export default {
  name: 'Index',
  components: {
    Generate,
  },
  async created() {
    const appId = localStorage.getItem('appId');
    await this.getSchemaAndLabel(appId);
  },
  methods: {
    ...mapState('generate-dispenser-number', ['loading']),
    ...mapActions('helper', ['getSchemaAndLabel']),
    ...mapMutations('generate-dispenser-number', ['setDispenserNumber']),
  },
};
</script>
