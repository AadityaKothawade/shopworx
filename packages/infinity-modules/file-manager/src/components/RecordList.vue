<template>
  <div>
    <!-- <v-expansion-panels>
      <v-expansion-panel
        ripple
        class="elevation-0"
        expand
        v-for="(record, key) in masterList"
        :key="key"
      >
      </v-expansion-panel>
    </v-expansion-panels> -->
    <v-expansion-panels>
      <v-expansion-panel
        ripple
        class="elevation-0"
        expand
        v-for="(rec, key) in masterList"
        :key="key"
      >
        <v-expansion-panel-header>
          {{key}}
        </v-expansion-panel-header>
        <v-expansion-panel-content>
          <record :rec="rec" :title="key"></record>
        </v-expansion-panel-content>
      </v-expansion-panel>
    </v-expansion-panels>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import Record from '../components/Record.vue';

export default {
  name: 'RecordList',
  components: {
    Record,
  },
  computed: {
    ...mapGetters('fileManager', ['masterList']),
  },
};
</script>
