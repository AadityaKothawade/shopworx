<template>
  <div style="height:100%">
    <template v-if="loading">
      <downtime-loading />
    </template>
    <template v-else-if="error">
      <downtime-error />
    </template>
    <template v-else-if="!error && !downtime">
      <downtime-no-records />
    </template>
    <template v-else>
      <div
        :key="i"
        :class="i !== 0 ? 'mt-8 mb-2' : 'mb-2'"
        class="headline ml-4 font-weight-medium"
        v-for="(groupData, groupKey, i) in downtime"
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
          <template #item.downtimestart="{ item }">
            {{ new Date(item.downtimestart).toLocaleTimeString('en-GB') }}
          </template>
          <!-- eslint-disable-next-line -->
          <template #item.downtimeend="{ item }">
            <span v-if="!inProgress(item)">
              {{ new Date(item.downtimeend).toLocaleTimeString('en-GB') }}
            </span>
            <span v-else>-</span>
          </template>
          <!-- eslint-disable-next-line -->
          <template #item.downtimeduration="{ item }">
            <span v-if="!inProgress(item)">
              {{ duration(item) }}
            </span>
            <span v-else>-</span>
          </template>
          <!-- eslint-disable-next-line -->
          <template #item.reasonname="{ item }">
            <assign-downtime :downtime="item" />
          </template>
          <!-- eslint-disable-next-line -->
          <template #item.isPlanned="{ item }">
            <v-icon
              v-if="item.isBreak"
              v-text="'$downtime'"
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
          <!-- eslint-disable-next-line -->
          <template #item.action="{ item }">
            <downtime-split
              :downtime="item"
              :duration="duration(item)"
              :inProgress="inProgress(item)"
            />
          </template>
          <!-- Remark Column -->
          <template #item.remark="{ item }">
            <div v-if="editRow === item._id">
              <v-text-field v-model="remarkText" dense hide-details placeholder="Enter remark">
              </v-text-field>

              <div class="d-flex mt-2 mb-1">
                <v-btn small color="success" class="mr-2" @click="updateRemark(item)">
                  Update
                </v-btn>

                <v-btn small color="error" @click="cancelRemark">
                  Cancel
                </v-btn>
              </div>
            </div>

            <div v-else>
              <span class="remark-text" :title="item.remark">
                {{ item.remark || 'Remark' }}
              </span>

              <v-btn icon small @click="startEdit(item)">
                <v-icon>mdi-pencil</v-icon>
              </v-btn>
            </div>
          </template>
        </v-data-table>
      </div>
    </template>
  </div>
</template>

<script>
import {
  mapState,
  mapActions,
  mapGetters,
  mapMutations,
} from 'vuex';
import DowntimeLoading from './DowntimeLoading.vue';
import DowntimeError from './DowntimeError.vue';
import DowntimeNoRecords from './DowntimeNoRecords.vue';
import DowntimeSplit from './DowntimeSplit.vue';
import AssignDowntime from './AssignDowntime.vue';

export default {
  name: 'DowntimeList',
  components: {
    DowntimeLoading,
    DowntimeError,
    DowntimeNoRecords,
    DowntimeSplit,
    AssignDowntime,
  },
  data() {
    return {
      remarkText: '',
      editRow: null,
      headers: [
        { text: this.$t('downtime.machine'), value: 'machinename' },
        { text: this.$t('downtime.downtimeStart'), value: 'downtimestart' },
        { text: this.$t('downtime.downtimeEnd'), value: 'downtimeend' },
        { text: this.$t('downtime.duration'), value: 'downtimeduration' },
        {
          text: this.$t('downtime.reason'),
          value: 'reasonname',
          sortable: false,
          width: '30%',
        },
        {
          text: this.$t('downtime.isPlanned'),
          value: 'isPlanned',
          sortable: false,
        },
        {
          text: this.$t('downtime.action'),
          value: 'action',
          sortable: false,
        },
        {
          text: 'Remark',
          value: 'remark',
          sortable: false,
        },
      ],

    };
  },
  computed: {
    ...mapState('downtimeLog', [
      'loading',
      'error',
      'selectedDowntimes',
      'toggleSelection',
    ]),
    ...mapGetters('downtimeLog', ['downtime']),
    selected: {
      get() {
        return this.selectedDowntimes;
      },
      set(val) {
        this.setSelectedDowntimes(val);
      },
    },
  },
  methods: {
    ...mapActions('downtimeLog', ['fetchDowntimeList', 'updateReason']),
    ...mapMutations('downtimeLog', ['setSelectedDowntimes']),
    duration(item) {
      const d = item.downtimeduration;
      const h = Math.floor(d / 3600);
      const m = Math.floor((d % 3600) / 60);
      const s = Math.floor((d % 3600) % 60);
      return `${h.toString().padStart(2, 0)}:${m.toString().padStart(2, 0)}:${s.toString().padStart(2, 0)}`;
    },
    inProgress(item) {
      return item.status === 'inProgress';
    },

    startEdit(item) {
      this.editRow = item._id;
      this.remarkText = item.remark || '';
    },

    cancelRemark() {
      this.editRow = null;
      this.remarkText = '';
    },

    updateRemark(item) {
      const payload = {
        remark: this.remarkText,
      };

      this.updateReason({
        id: item._id,
        payload,
      });

      this.editRow = null;
      this.remarkText = '';
    },
  },
  created() {
    this.fetchDowntimeList();
  },

};
</script>

<style scoped>
.remark-text {
  max-width: 50px;
  /* adjust width as needed */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
  vertical-align: middle;
  font-size: small;
}
</style>
