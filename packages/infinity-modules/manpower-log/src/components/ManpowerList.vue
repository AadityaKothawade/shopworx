<template>
  <v-container fluid style="height:100%">
    <v-row>
      <v-col cols="4">
        <v-select
          outlined
          label="Shift"
          :items="[]"
        ></v-select>
      </v-col>
      <v-col cols="4">
        <v-select
          outlined
          label="Hour"
          :items="[]"
        ></v-select>
      </v-col>
      <v-col cols="4">
        <v-select
          outlined
          label="Cell"
          :items="[]"
        ></v-select>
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
        <v-data-table
          v-model="selected"
          :items="groupData.values"
          :headers="headers"
          hide-default-footer
          item-key="_id"
          disable-pagination
          :show-select="toggleSelection"
        >
          <!-- eslint-disable-next-line -->
          <template #item.manpowerstart="{ item }">
            {{ new Date(item.manpowerstart).toLocaleTimeString('en-GB') }}
          </template>
          <!-- eslint-disable-next-line -->
          <template #item.manpowerend="{ item }">
            <span v-if="!inProgress(item)">
              {{ new Date(item.manpowerend).toLocaleTimeString('en-GB') }}
            </span>
            <span v-else>-</span>
          </template>
          <!-- eslint-disable-next-line -->
          <template #item.manpowerduration="{ item }">
            <span v-if="!inProgress(item)">
              {{ duration(item) }}
            </span>
            <span v-else>-</span>
          </template>
          <!-- eslint-disable-next-line -->
          <template #item.isPlanned="{ item }">
            <v-icon
              v-if="item.isBreak"
              v-text="'$manpower'"
              color="accent"
              :title="item.breakName"
            ></v-icon>
            <v-icon
              v-if="item.isHoliday"
              v-text="'$holidays'"
              color="accent"
              :title="item.holidayName"
            ></v-icon>
            <span v-if="!item.isBreak && !item.isHoliday">-</span>
          </template>
        </v-data-table>
      </div>
    </template>
  </v-container>
</template>

<script>
import {
  mapState,
  mapActions,
  mapGetters,
  mapMutations,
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
  data() {
    return {
      headers: [
        { text: this.$t('manpower.machine'), value: 'machinename' },
        { text: this.$t('manpower.manpowerStart'), value: 'manpowerstart' },
        { text: this.$t('manpower.manpowerEnd'), value: 'manpowerend' },
        { text: this.$t('manpower.duration'), value: 'manpowerduration' },
        {
          text: this.$t('manpower.reason'),
          value: 'reasonname',
          sortable: false,
          width: '30%',
        },
        {
          text: this.$t('manpower.isPlanned'),
          value: 'isPlanned',
          sortable: false,
        },
        {
          text: this.$t('manpower.action'),
          value: 'action',
          sortable: false,
        },
      ],
    };
  },
  computed: {
    ...mapState('manpowerLog', [
      'loading',
      'error',
      'selectedManpowers',
      'toggleSelection',
    ]),
    ...mapGetters('manpowerLog', ['manpower']),
    selected: {
      get() {
        return this.selectedManpowers;
      },
      set(val) {
        this.setSelectedManpowers(val);
      },
    },
  },
  methods: {
    ...mapActions('manpowerLog', ['fetchManpowerList']),
    ...mapMutations('manpowerLog', ['setSelectedManpowers']),
    duration(item) {
      const d = item.manpowerduration;
      const h = Math.floor(d / 3600);
      const m = Math.floor((d % 3600) / 60);
      const s = Math.floor((d % 3600) % 60);
      return `${h.toString().padStart(2, 0)}:${m.toString().padStart(2, 0)}:${s.toString().padStart(2, 0)}`;
    },
    inProgress(item) {
      return item.status === 'inProgress';
    },
  },
  created() {
    this.fetchManpowerList();
  },
};
</script>
