<template>
  <div style="height:100%">
    <portal to="app-header">
      <span>{{ $t('monthlyPlan.title') }}</span>
      <v-btn icon small class="ml-4 mb-1">
        <v-icon v-text="'$info'"></v-icon>
      </v-btn>
      <v-btn
        icon
        small
        class="ml-2 mb-1"
        @click="showSettings = true"
      >
        <v-icon v-text="'$settings'"></v-icon>
      </v-btn>
      <v-btn
        icon
        small
        class="ml-2 mb-1"
        @click="fetchMonthlyPlans"
      >
        <v-icon>mdi-refresh</v-icon>
      </v-btn>
    </portal>

    <v-container fluid>
      <!-- Toolbar with buttons -->
      <div class="d-flex align-center justify-end mb-3">
        <v-menu
          v-model="monthPickerMenu"
          :close-on-content-click="false"
          offset-y
          min-width="290px"
        >
          <template #activator="{ on, attrs }">
            <v-btn
              small
              outlined
              color="primary"
              class="text-none mr-2"
              v-bind="attrs"
              v-on="on"
            >
              <v-icon left small>mdi-calendar</v-icon>
              {{ displayMonth }}
            </v-btn>
          </template>
          <v-date-picker
            :value="pickerMonth"
            type="month"
            @input="onMonthChange"
          />
        </v-menu>
        <v-btn
          small
          outlined
          color="primary"
          class="text-none mr-2"
          @click="downloadTemplate"
        >
          <v-icon left small>mdi-download</v-icon>
          Download CSV template
        </v-btn>
        <upload-csv-btn @uploaded="onPlanSaved" />
        <monthly-plan-form-btn @saved="onPlanSaved" />
        <v-btn
          small
          outlined
          color="primary"
          class="text-none"
          @click="toggleDrawer"
        >
          <v-icon left small>mdi-filter-variant</v-icon>
          Filters
        </v-btn>
      </div>
      <v-card outlined>
        <v-card-text v-if="loading" class="text-center pa-8">
          <v-progress-circular indeterminate color="primary" />
          <div class="mt-2 caption">
            {{ $t('monthlyPlan.loading') }}
          </div>
        </v-card-text>
        <v-data-table
          v-else-if="filteredPlans.length"
          :headers="tableHeaders"
          :items="filteredPlans"
          :items-per-page="itemsPerPage"
          :footer-props="{
            'items-per-page-options': [10, 20, 50],
          }"
          dense
          class="elevation-0"
        >
          <template #item.productionintonnage="{ item }">
            {{ item.productionintonnage || '-' }}
          </template>
          <template #item.monthyear="{ item }">
            {{ formatMonth(item.monthyear) }}
          </template>
          <template #item.machinename="{ item }">
            {{ item.machinename || '-' }}
          </template>
          <template #body.append>
            <tr class="font-weight-bold grey lighten-4">
              <td>Total</td>
              <td></td>
              <td></td>
              <td>{{ totalTonnage }}</td>
              <td></td>
              <td></td>
            </tr>
          </template>
        </v-data-table>
        <v-card-text v-else class="text-center pa-8">
          <v-icon size="48" color="grey lighten-1">
            mdi-calendar-blank
          </v-icon>
          <div class="mt-2 body-2 grey--text">
            {{ $t('monthlyPlan.noRecords') }}
          </div>
        </v-card-text>
      </v-card>
    </v-container>

    <!-- Filter Drawer -->
    <filter-drawer />

    <!-- Settings Dialog -->
    <v-dialog v-model="showSettings" max-width="500">
      <v-card>
        <v-card-title class="subtitle-1 font-weight-bold">
          Settings
          <v-spacer />
          <v-btn icon @click="showSettings = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-divider />
        <v-card-text class="pt-4">
          <v-select
            v-model="settings.defaultRowsPerPage"
            :items="[10, 20, 50]"
            label="Default Rows Per Page"
            dense
            outlined
            class="mb-3"
          />
          <v-switch
            v-model="settings.showTonnageTotal"
            label="Show Tonnage Total in Footer"
            dense
            class="mb-3"
          />
          <v-switch
            v-model="settings.autoCalculateTonnage"
            label="Auto Calculate Tonnage"
            dense
          />
        </v-card-text>
        <v-divider />
        <v-card-actions class="pa-3">
          <v-spacer />
          <v-btn
            color="primary"
            class="text-none"
            @click="saveSettings"
          >
            Save
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import {
  mapState,
  mapGetters,
  mapActions,
  mapMutations,
} from 'vuex';
import MonthlyPlanFormBtn from '../components/MonthlyPlanFormBtn.vue';
import UploadCsvBtn from '../components/UploadCsvBtn.vue';
import FilterDrawer from '../components/FilterDrawer.vue';

export default {
  name: 'MonthlyPlanning',
  components: { MonthlyPlanFormBtn, UploadCsvBtn, FilterDrawer },
  data() {
    return {
      showSettings: false,
      monthPickerMenu: false,
      settings: {
        defaultRowsPerPage: 10,
        showTonnageTotal: true,
        autoCalculateTonnage: true,
      },
      itemsPerPage: 10,
      tableHeaders: [
        { text: 'Part', value: 'partname', class: 'text-center' },
        { text: 'Color', value: 'color', class: 'text-center' },
        { text: 'Quantity', value: 'quantity', class: 'text-center' },
        {
          text: 'Production in Tonnage',
          value: 'productionintonnage',
          class: 'text-center',
        },
        { text: 'Month', value: 'monthyear', class: 'text-center' },
        { text: 'Machine', value: 'machinename', class: 'text-center' },
      ],
    };
  },
  computed: {
    ...mapState('monthlyPlanning', ['loading', 'selectedMonthYear']),
    ...mapGetters('monthlyPlanning', ['filteredPlans']),
    displayMonth() {
      const v = this.selectedMonthYear;
      if (!v) return 'Select Month';
      const s = String(v);
      const year = s.substring(0, 4);
      const month = s.substring(4, 6);
      const months = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
      ];
      return `${months[parseInt(month, 10) - 1]} ${year}`;
    },
    pickerMonth() {
      const v = this.selectedMonthYear;
      if (!v) return null;
      const s = String(v);
      return `${s.substring(0, 4)}-${s.substring(4, 6)}`;
    },
    totalTonnage() {
      const sum = this.filteredPlans.reduce(
        (acc, p) => acc + (parseFloat(p.productionintonnage) || 0),
        0,
      );
      return sum.toFixed(3);
    },
  },
  created() {
    this.initElement();
    this.fetchMonthlyPlans();
    this.fetchParts();
    this.fetchMachines();
  },
  methods: {
    ...mapActions('monthlyPlanning', [
      'initElement',
      'fetchMonthlyPlans',
      'fetchParts',
      'fetchMachines',
    ]),
    ...mapMutations('monthlyPlanning', ['setDrawer', 'setSelectedMonthYear']),
    toggleDrawer() {
      this.setDrawer(true);
    },
    onMonthChange(val) {
      this.monthPickerMenu = false;
      const monthYear = parseInt(`${val.replace('-', '')}01`, 10);
      this.setSelectedMonthYear(monthYear);
      this.fetchMonthlyPlans();
    },
    saveSettings() {
      this.itemsPerPage = this.settings.defaultRowsPerPage;
      this.showSettings = false;
    },
    onPlanSaved() {
      this.fetchMonthlyPlans();
    },
    downloadTemplate() {
      const csv = 'partname,color,quantity,monthyear,machinename\n'
        + 'BACIA 21ltr,White MB,5000,2026-08,BM-1-JMV-60\n'
        + 'Sfg-Termica Jumbo-75-Outer Body,Red MB,3000,2026-08,\n'
        + 'BACIA 125 LITROS,Blue MB,2000,2026-09,IM-1-CLF-1200\n';
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'monthly-plan-template.csv';
      link.click();
      URL.revokeObjectURL(url);
    },
    formatMonth(val) {
      if (!val) return '-';
      const s = String(val);
      let year;
      let month;
      if (s.includes('-')) {
        [year, month] = s.split('-');
      } else if (s.length >= 6) {
        year = s.substring(0, 4);
        month = s.substring(4, 6);
      } else {
        return s;
      }
      const months = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
      ];
      return `${months[parseInt(month, 10) - 1]} ${year}`;
    },
  },
};
</script>
