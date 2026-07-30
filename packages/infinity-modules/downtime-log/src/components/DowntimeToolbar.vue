<template>
  <portal to="app-extension">
    <v-toolbar
      flat
      dense
      :color="$vuetify.theme.dark ? '#121212': ''"
    >
      <div v-if="selectedDowntimes.length > 0 && toggleSelection">
         <assign-reason-dialog />
      </div>
      <v-spacer></v-spacer>
      <div class="mt-1">
        <span class="title">
          <span v-if="filterCount">
            {{ $t('downtime.records', {
              current: filterCount,
              total: totalCount
            }) }}
            <span v-if="$vuetify.breakpoint.smAndUp">|</span>
          </span>
          <span v-if="$vuetify.breakpoint.smAndUp">
            {{ machine }} | {{ shift }} - {{ date }}
          </span>
        </span>
      </div>
      <v-btn
        icon
        small
        outlined
        class="ml-2"
        @click="toggleDrawer(true)"
      >
        <v-icon small v-if="!drawer">mdi-filter-variant</v-icon>
        <v-icon small v-else>mdi-check</v-icon>
      </v-btn>
    </v-toolbar>
  </portal>
</template>

<script>
import { mapState, mapMutations, mapGetters } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import AssignReasonDialog from './AssignReasonDialog.vue';

export default {
  name: 'DowntimeToolbar',
  components: {
    AssignReasonDialog,
  },
  data() {
    return {
      edit: false,
    };
  },
  computed: {
    ...mapState('downtimeLog', [
      'drawer',
      'downtimeList',
      'selectedDuration',
      'selectedDowntimes',
      'toggleSelection',
      'downtimeCount',
    ]),
    ...mapState('webApp', ['appSchema']),
    ...mapGetters('webApp', ['filters', 'filteredRecords']),
    ...mapGetters('helper', ['locale']),
    machine() {
      let machine = '';
      if (this.filters && this.filters.machinename) {
        if (this.filters.machinename.value === 'All') {
          machine = this.$t('downtime.allMachines');
        } else {
          machine = this.filters.machinename.value;
        }
      }
      return machine;
    },
    shift() {
      let machine = '';
      if (this.filters && this.filters.shiftName) {
        if (this.filters.shiftName.value === 'All') {
          machine = this.$t('downtime.allShifts');
        } else {
          machine = this.filters.shiftName.value;
        }
      }
      return machine;
    },
    date() {
      return this.filters && this.filters.date
        ? formatDate(
          new Date(this.filters.date.value),
          'PP',
          { locale: this.locale },
        ) : '';
    },
    filterCount() {
      const downtime = this.filteredRecords(this.downtimeList);
      if (this.downtimetypeIsShift) {
        return this.groupedCount(downtime);
      }
      return downtime.length;
    },
    totalCount() {
      if (this.downtimetypeIsShift) {
        return this.groupedCount(this.downtimeList);
      }
      return this.downtimeCount;
    },
    downtimetypeIsShift() {
      let downtimetype = false;
      const schemaDetails = this.appSchema;
      if (
        schemaDetails
        && schemaDetails.length
        && schemaDetails[0].downtimeDataConfig
        && schemaDetails[0].downtimeDataConfig.length
      ) {
        const dataConfig = schemaDetails[0].downtimeDataConfig.find(
          (item) => item.value === 'downtimetypeshift',
        );
        if (dataConfig) {
          downtimetype = dataConfig.display;
        }
      }
      return downtimetype;
    },
  },
  methods: {
    ...mapMutations('downtimeLog', ['toggleDrawer']),
    groupedCount(records = []) {
      const groups = [];
      const sortedRecords = [...records].sort((a, b) => (
        new Date(a.downtimestart).getTime() - new Date(b.downtimestart).getTime()
      ));

      sortedRecords.forEach((record) => {
        const start = Math.floor(new Date(record.downtimestart).getTime() / 1000) * 1000;
        const end = Math.floor(new Date(record.downtimeend).getTime() / 1000) * 1000;
        const actualStart = Math.floor(
          new Date(record.actualdowntimestart).getTime() / 1000,
        ) * 1000;
        const machine = String(record.machinename || '').trim().toLowerCase();

        if (!machine || Number.isNaN(start) || Number.isNaN(end) || Number.isNaN(actualStart)) {
          groups.push({ key: record._id, end });
          return;
        }

        const shift = String(record.shiftName || record.shiftname || '').trim().toLowerCase();
        const reason = String(
          record.reasoncode || record.reasonid || record.reasonname || 'unassigned',
        ).trim().toLowerCase();
        const planned = `${record.isBreak || false}|${record.breakName || ''}|${record.isHoliday || false}|${record.holidayName || ''}`;
        const key = `${shift}|${actualStart}|${machine}|${reason}|${planned}`;
        const group = groups.slice().reverse().find((g) => (
          g.key === key && Math.abs(g.end - start) <= 1000
        ));

        if (group) {
          group.end = Math.max(group.end, end);
        } else {
          groups.push({ key, end });
        }
      });

      return groups.length;
    },
  },
};
</script>
