<template>
  <v-container
    fluid
    grid-list-lg
    fill-height
    id="home"
    class="py-2"
  >
    <v-layout column>
      <v-flex xs12>
        <v-card
          flat
          class="border-round"
        >
          <v-card-title>
            <select-module></select-module>
          </v-card-title>
          <v-card-text id="home-container">
         <base-loading v-if="loading"></base-loading>
         <no-result v-if="noResult"></no-result>
            <record-list>
              <template #default="{ record, title }">
                <record :record="record" :title="title"></record>
              </template>
            </record-list>
          </v-card-text>
        </v-card>
      </v-flex>
    </v-layout>
  </v-container>
</template>

<script>
import { mapState } from 'vuex';
import SelectModule from '../components/input/SelectModule.vue';
import RecordList from '../components/RecordList.vue';
import Record from '../components/Record.vue';
import BaseLoading from '../components/base/loading.vue';
import NoResult from '../components/base/NoResult.vue';

export default {
  name: 'Home',
  components: {
    SelectModule,
    RecordList,
    Record,
    BaseLoading,
    NoResult,
  },
  computed: {
    ...mapState('fileManager', ['loading', 'noResult']),
  },
};
</script>

<style lang="scss" scoped>
.border-round {
  border-radius: 10px;
}
#home-container {
  height: calc(100vh - 220px);
  overflow: auto;
}
</style>
