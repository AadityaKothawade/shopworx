<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        Generate Dispenser Number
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
          Click to refresh
        </v-tooltip>
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <generate></generate>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapMutations } from 'vuex';
import Generate from './Generate.vue';

export default {
  name: 'Index',
  components: {
    Generate,
  },
  methods: {
    ...mapState('generate-dispenser-number', ['loading']),
    ...mapMutations('generate-dispenser-number', ['setDispenserNumber']),
  },
};
</script>
