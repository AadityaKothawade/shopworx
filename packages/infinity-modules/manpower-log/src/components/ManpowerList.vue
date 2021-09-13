<template>
  <v-container fluid style="height:100%">
    <v-row>
      <v-col cols="4">
        <v-select
          :items="[]"
          label="Hour"
          outlined
          dense
          :disabled="loading"
          hide-details="auto"
        ></v-select>
      </v-col>
      <v-col cols="4">
        <v-text-field
          type="text"
          outlined
          dense
          :disabled="loading"
          label="Manpower count"
          hide-details="auto"
        ></v-text-field>
      </v-col>
      <v-col cols="4">
        <v-btn
          block
          :disabled="loading"
          color="primary"
          class="text-none"
        >
          Submit
        </v-btn>
      </v-col>
    </v-row>
    <template v-if="loading">
      <manpower-loading />
    </template>
    <template v-else-if="error">
      <manpower-error />
    </template>
    <template v-else-if="!error && !manpower">
      <manpower-no-records />
    </template>
    <template v-else>
      <div
        :key="i"
        :class="i !== 0 ? 'mt-8 mb-2' : 'mb-2'"
        class="headline ml-4 font-weight-medium"
        v-for="(groupData, groupKey, i) in manpower"
      >
        <div class="primary--text">
          {{ groupKey }}
        </div>
      </div>
    </template>
  </v-container>
</template>

<script>
import {
  mapState,
  mapActions,
  mapGetters,
} from 'vuex';
import ManpowerLoading from './ManpowerLoading.vue';
import ManpowerError from './ManpowerError.vue';
import ManpowerNoRecords from './ManpowerNoRecords.vue';

export default {
  name: 'ManpowerList',
  components: {
    ManpowerLoading,
    ManpowerError,
    ManpowerNoRecords,
  },
  computed: {
    ...mapState('manpowerLog', [
      'loading',
      'error',
      'toggleSelection',
    ]),
    ...mapGetters('webApp', ['filters']),
    ...mapGetters('manpowerLog', ['manpower']),
  },
  methods: {
    ...mapActions('manpowerLog', ['fetchManpowerList']),
  },
  created() {
    this.fetchManpowerList();
  },
};
</script>
