<template>
  <v-container fluid>
    <!-- Filter row 1: date/time range -->
    <v-row dense>
      <v-col cols="12" sm="6" md="2">
        <v-text-field
          v-model="localFilters.start"
          :label="$t('usage.startDate')"
          type="date"
          dense
          outlined
        />
      </v-col>
      <v-col cols="12" sm="6" md="2">
        <v-text-field
          v-model="localFilters.startTime"
          :label="$t('usage.startTime')"
          type="time"
          dense
          outlined
        />
      </v-col>
      <v-col cols="12" sm="6" md="2">
        <v-text-field
          v-model="localFilters.end"
          :label="$t('usage.endDate')"
          type="date"
          dense
          outlined
        />
      </v-col>
      <v-col cols="12" sm="6" md="2">
        <v-text-field
          v-model="localFilters.endTime"
          :label="$t('usage.endTime')"
          type="time"
          dense
          outlined
        />
      </v-col>
    </v-row>

    <!-- Filter row 2: entity dropdowns -->
    <v-row dense>
      <v-col cols="12" sm="6" md="3">
        <v-select
          v-model="localFilters.module"
          :items="moduleNameItems"
          :label="$t('usage.appName')"
          dense
          outlined
          clearable
          @change="localFilters.webApp = null"
        />
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-select
          v-model="localFilters.webApp"
          :items="webAppOptions"
          :label="$t('usage.featureName')"
          :disabled="webAppOptions.length === 0"
          dense
          outlined
          clearable
        />
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-autocomplete
          v-model="localFilters.user"
          :items="userNames"
          :label="$t('usage.userName')"
          dense
          outlined
          clearable
        />
      </v-col>
      <v-col cols="12" sm="6" md="3" class="d-flex align-center pb-4">
        <v-switch
          v-model="localFilters.tvOnly"
          :label="$t('usage.tvDevices')"
          dense
          hide-details
          class="mt-0"
        />
      </v-col>
    </v-row>

    <!-- Apply / Reset -->
    <v-row dense>
      <v-col cols="12" class="text-right">
        <v-btn
          color="primary"
          class="mr-2"
          :loading="loading || pageViewLoading"
          @click="applyFilters"
        >
          {{ $t('usage.apply') }}
        </v-btn>
        <v-btn text @click="resetAndFetch">
          {{ $t('usage.reset') }}
        </v-btn>
      </v-col>
    </v-row>

    <v-tabs v-model="tab" class="mt-2">
      <v-tab>{{ $t('usage.pageTime') }}</v-tab>
      <v-tab>{{ $t('usage.apiUsage') }}</v-tab>
    </v-tabs>

    <v-tabs-items v-model="tab">
      <!-- Page Time Tab -->
      <v-tab-item>
        <v-row dense class="mt-4">
          <v-col cols="12" sm="6" md="2">
            <v-card outlined>
              <v-card-title>{{ $t('usage.totalPageViews') }}</v-card-title>
              <v-card-text class="headline font-weight-bold">
                {{ pageViewSummary.totalViews }}
              </v-card-text>
            </v-card>
          </v-col>
          <v-col cols="12" sm="6" md="2">
            <v-card outlined>
              <v-card-title>{{ $t('usage.totalTimeSpent') }}</v-card-title>
              <v-card-text class="headline font-weight-bold">
                {{ formatDuration(pageViewSummary.totalDurationMs) }}
              </v-card-text>
            </v-card>
          </v-col>
          <v-col cols="12" sm="6" md="2">
            <v-card outlined>
              <v-card-title>{{ $t('usage.activeTime') }}</v-card-title>
              <v-card-text class="headline font-weight-bold">
                {{ formatDuration(pageViewSummary.totalActiveMs) }}
              </v-card-text>
            </v-card>
          </v-col>
          <v-col cols="12" sm="6" md="2">
            <v-card outlined>
              <v-card-title>{{ $t('usage.avgTimePerPage') }}</v-card-title>
              <v-card-text class="headline font-weight-bold">
                {{ formatDuration(pageViewSummary.avgDurationMs) }}
              </v-card-text>
            </v-card>
          </v-col>
          <v-col cols="12" sm="6" md="2">
            <v-card outlined>
              <v-card-title>{{ $t('usage.activeUsers') }}</v-card-title>
              <v-card-text class="headline font-weight-bold">
                {{ pageViewSummary.uniqueUsers }}
              </v-card-text>
            </v-card>
          </v-col>
          <v-col cols="12" sm="6" md="2">
            <v-card outlined>
              <v-card-title>{{ $t('usage.mostVisitedPage') }}</v-card-title>
              <v-card-text class="headline font-weight-bold">
                {{ pageViewSummary.mostVisitedPage }}
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <!-- Heatmap: Page × User × Duration -->
        <v-row dense class="mt-4">
          <v-col cols="12">
            <v-card outlined>
              <v-card-title>{{ $t('usage.pageUserHeatmap') }}</v-card-title>
              <v-card-text v-if="pageViewLoading" class="text-center py-8">
                <v-progress-circular indeterminate color="primary" />
              </v-card-text>
              <v-card-text v-else-if="heatmapHasData">
                <highcharts :options="heatmapOptions" />
              </v-card-text>
              <v-card-text v-else class="text--secondary text-center py-8">
                {{ $t('usage.noData') }}
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <v-row dense class="mt-4">
          <v-col cols="12" md="6">
            <v-card outlined>
              <v-card-title class="justify-space-between">
                <span>{{ $t('usage.byPage') }}</span>
                <v-btn
                  icon
                  small
                  :title="$t('usage.downloadCsv')"
                  @click="downloadCsv(formattedPageTable, pageHeaders, 'by-page')"
                >
                  <v-icon small>mdi-download</v-icon>
                </v-btn>
              </v-card-title>
              <v-data-table
                :headers="pageHeaders"
                :items="formattedPageTable"
                :loading="pageViewLoading"
                dense
                disable-sort
                class="elevation-0"
              />
            </v-card>
          </v-col>
          <v-col cols="12" md="6">
            <v-card outlined>
              <v-card-title class="justify-space-between">
                <span>{{ $t('usage.byUser') }}</span>
                <div class="d-flex align-center">
                  <span class="caption text--secondary font-weight-regular mr-2">
                    <v-icon x-small class="mr-1">
                      mdi-cursor-default-click-outline
                    </v-icon>
                    Click row for details
                  </span>
                  <v-btn
                    icon
                    small
                    :title="$t('usage.downloadCsv')"
                    @click="downloadCsv(formattedPageUserTable, pageUserHeaders, 'by-user-time')"
                  >
                    <v-icon small>mdi-download</v-icon>
                  </v-btn>
                </div>
              </v-card-title>
              <v-data-table
                :headers="pageUserHeaders"
                :items="formattedPageUserTable"
                :loading="pageViewLoading"
                dense
                disable-sort
                class="elevation-0 clickable-rows"
                @click:row="goToUser"
              />
            </v-card>
          </v-col>
        </v-row>
      </v-tab-item>

      <!-- Page Hits Tab -->
      <v-tab-item>
        <v-row dense class="mt-4">
          <v-col cols="12" md="4">
            <v-card outlined>
              <v-card-title>{{ $t('usage.totalHits') }}</v-card-title>
              <v-card-text class="display-1 font-weight-bold">
                {{ summary.totalHits }}
              </v-card-text>
            </v-card>
          </v-col>
          <v-col cols="12" md="4">
            <v-card outlined>
              <v-card-title>{{ $t('usage.uniqueUsers') }}</v-card-title>
              <v-card-text class="display-1 font-weight-bold">
                {{ summary.uniqueUsers }}
              </v-card-text>
            </v-card>
          </v-col>
          <v-col cols="12" md="4">
            <v-card outlined>
              <v-card-title>{{ $t('usage.topApp') }}</v-card-title>
              <v-card-text class="headline font-weight-bold">
                {{ summary.topApp }}
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <v-row dense class="mt-4">
          <v-col cols="12" md="6">
            <v-card outlined>
              <v-card-title class="justify-space-between">
                <span>{{ $t('usage.byUser') }}</span>
                <div class="d-flex align-center">
                  <span class="caption text--secondary font-weight-regular mr-2">
                    <v-icon x-small class="mr-1">
                      mdi-cursor-default-click-outline
                    </v-icon>
                    Click row for details
                  </span>
                  <v-btn
                    icon
                    small
                    :title="$t('usage.downloadCsv')"
                    @click="downloadCsv(formattedUserTable, userHeaders, 'by-user-hits')"
                  >
                    <v-icon small>mdi-download</v-icon>
                  </v-btn>
                </div>
              </v-card-title>
              <v-data-table
                :headers="userHeaders"
                :items="formattedUserTable"
                :loading="loading"
                dense
                disable-sort
                class="elevation-0 clickable-rows"
                @click:row="goToUser"
              />
            </v-card>
          </v-col>
          <v-col cols="12" md="6">
            <v-card outlined>
              <v-card-title class="justify-space-between">
                <span>{{ $t('usage.byApp') }}</span>
                <v-btn
                  icon
                  small
                  :title="$t('usage.downloadCsv')"
                  @click="downloadCsv(tables.byApp, appHeaders, 'by-app')"
                >
                  <v-icon small>mdi-download</v-icon>
                </v-btn>
              </v-card-title>
              <v-data-table
                :headers="appHeaders"
                :items="tables.byApp"
                :loading="loading"
                dense
                disable-sort
                class="elevation-0"
              />
            </v-card>
          </v-col>
        </v-row>
      </v-tab-item>
    </v-tabs-items>

    <v-alert
      v-if="error"
      type="error"
      dense
      outlined
      class="mt-4"
    >
      {{ error }}
    </v-alert>
  </v-container>
</template>

<script>
import { mapActions, mapGetters, mapState } from 'vuex';

const toInputDate = (date) => {
  if (!date) return '';
  try {
    const d = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(d.getTime())) return '';
    return d.toISOString().slice(0, 10);
  } catch (e) {
    return '';
  }
};

const toInputTime = (date) => {
  if (!date) return '';
  try {
    const d = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(d.getTime())) return '';
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  } catch (e) {
    return '';
  }
};

const toDate = (dateStr, timeStr, isEndDate = false) => {
  if (!dateStr) return null;
  try {
    const combined = timeStr ? `${dateStr}T${timeStr}:00` : dateStr;
    const d = new Date(combined);
    if (Number.isNaN(d.getTime())) return null;
    if (!timeStr) {
      if (isEndDate) {
        d.setHours(23, 59, 59, 999);
      } else {
        d.setHours(0, 0, 0, 0);
      }
    }
    return d;
  } catch (e) {
    return null;
  }
};

const formatDuration = (ms) => {
  if (!ms || ms <= 0) return '-';
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
  return `${seconds}s`;
};

export default {
  name: 'UsageOverview',
  data() {
    return {
      tab: 0,
      usageFetched: false,
      localFilters: {
        start: '',
        startTime: '',
        end: '',
        endTime: '',
        module: null,
        webApp: null,
        user: null,
        tvOnly: false,
      },
      userHeaders: [
        { text: this.$t('usage.user'), value: 'user' },
        { text: this.$t('usage.hits'), value: 'hits' },
        { text: this.$t('usage.lastAccess'), value: 'lastAccess' },
        { text: this.$t('usage.topApp'), value: 'topApp' },
      ],
      appHeaders: [
        { text: this.$t('usage.app'), value: 'app' },
        { text: this.$t('usage.hits'), value: 'hits' },
        { text: this.$t('usage.users'), value: 'users' },
      ],
      pageHeaders: [
        { text: this.$t('usage.appName'), value: 'app' },
        { text: this.$t('usage.module'), value: 'module' },
        { text: this.$t('usage.pageViews'), value: 'views' },
        { text: this.$t('usage.totalTimeSpent'), value: 'totalDuration' },
        { text: this.$t('usage.activeTime'), value: 'activeTime' },
        { text: this.$t('usage.avgTimePerPage'), value: 'avgDuration' },
      ],
      pageUserHeaders: [
        { text: this.$t('usage.user'), value: 'user' },
        { text: this.$t('usage.pageViews'), value: 'views' },
        { text: this.$t('usage.totalTimeSpent'), value: 'totalDuration' },
        { text: this.$t('usage.activeTime'), value: 'activeTime' },
      ],
    };
  },
  computed: {
    ...mapState('usage', ['filters', 'loading', 'error', 'pageViewLoading']),
    ...mapGetters('usage', [
      'summary',
      'tables',
      'pageViewSummary',
      'pageViewsByPage',
      'pageViewsByUser',
      'pageUserDurationMatrix',
      'moduleNames',
      'webAppOptionsForModule',
      'userNames',
    ]),
    moduleNameItems() {
      return this.moduleNames.map((m) => ({ text: m.description, value: m.name }));
    },
    // Recomputes whenever localFilters.module changes so the dropdown updates
    // immediately when the user selects an App/Dashboard — before clicking Apply.
    webAppOptions() {
      return this.webAppOptionsForModule(this.localFilters.module);
    },
    formattedUserTable() {
      return (this.tables.byUser || []).map((item) => ({
        ...item,
        lastAccess: this.formatDate(item.lastAccess),
      }));
    },
    formattedPageTable() {
      return this.pageViewsByPage.map((item) => ({
        ...item,
        totalDuration: formatDuration(item.totalDurationMs),
        activeTime: formatDuration(item.totalActiveMs),
        avgDuration: formatDuration(item.avgDurationMs),
      }));
    },
    formattedPageUserTable() {
      return this.pageViewsByUser.map((item) => ({
        ...item,
        totalDuration: formatDuration(item.totalDurationMs),
        activeTime: formatDuration(item.totalActiveMs),
      }));
    },
    heatmapHasData() {
      return this.pageUserDurationMatrix.points && this.pageUserDurationMatrix.points.length > 0;
    },
    heatmapOptions() {
      const { pages, users, points } = this.pageUserDurationMatrix;
      const maxDuration = points.reduce((m, p) => Math.max(m, p[2]), 0);

      const maxLabelChars = pages.reduce((m, p) => Math.max(m, p.label.length), 0);
      const labelMargin = Math.max(120, Math.ceil(maxLabelChars * 5.7) + 40);
      const minPlotWidth = pages.length * 80;

      return {
        chart: {
          type: 'heatmap',
          marginTop: 40,
          marginBottom: labelMargin,
          height: Math.max(300, users.length * 40 + labelMargin),
          scrollablePlotArea: {
            minWidth: minPlotWidth,
            scrollPositionX: 0,
          },
        },
        title: { text: null },
        exporting: { enabled: true },
        xAxis: {
          categories: pages.map((p) => p.label),
          labels: {
            rotation: -45,
            align: 'right',
            style: { fontSize: '14px', fontWeight: '500' },
          },
        },
        yAxis: {
          categories: users.map((u) => u.label),
          title: null,
          reversed: true,
          labels: {
            style: { fontSize: '14px', fontWeight: '500' },
          },
        },
        colorAxis: {
          min: 0,
          max: maxDuration || 1,
          minColor: '#EBF5FB',
          maxColor: '#1565C0',
          labels: {
            style: { fontSize: '13px' },
            formatter() {
              return formatDuration(this.value);
            },
          },
        },
        legend: {
          align: 'right',
          layout: 'vertical',
          verticalAlign: 'middle',
          itemStyle: { fontSize: '13px' },
        },
        tooltip: {
          style: { fontSize: '13px' },
          formatter() {
            return `<b>${this.series.xAxis.categories[this.point.x]}</b><br>
              User: <b>${this.series.yAxis.categories[this.point.y]}</b><br>
              Active time: <b>${formatDuration(this.point.value)}</b>`;
          },
        },
        series: [{
          name: this.$t('usage.activeTime'),
          borderWidth: 1,
          borderColor: '#ffffff',
          data: points,
          dataLabels: {
            enabled: users.length <= 10 && pages.length <= 15,
            formatter() {
              return formatDuration(this.point.value);
            },
            style: { fontSize: '13px', fontWeight: '500' },
          },
        }],
      };
    },
  },
  watch: {
    tab(val) {
      if (val === 1 && !this.usageFetched) {
        this.fetchUsage();
        this.usageFetched = true;
      }
    },
  },
  created() {
    this.resetLocalFromStore();
    this.fetchPageViews();
  },
  methods: {
    ...mapActions('usage', ['fetchUsage', 'resetFilters', 'fetchPageViews']),
    formatDuration,
    formatDate(dateString) {
      if (!dateString) return '-';
      try {
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return dateString || '-';
        return date.toLocaleString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });
      } catch (e) {
        return dateString || '-';
      }
    },
    resetLocalFromStore() {
      this.localFilters.start = toInputDate(this.filters.startDate);
      this.localFilters.startTime = toInputTime(this.filters.startDate);
      this.localFilters.end = toInputDate(this.filters.endDate);
      this.localFilters.endTime = toInputTime(this.filters.endDate);
      this.localFilters.module = this.filters.module || null;
      this.localFilters.webApp = this.filters.webApp || null;
      this.localFilters.user = this.filters.user || null;
      this.localFilters.tvOnly = this.$store.state.usage.tvOnly || false;
    },
    applyFilters() {
      const startDate = toDate(this.localFilters.start, this.localFilters.startTime, false);
      const endDate = toDate(this.localFilters.end, this.localFilters.endTime, true);

      if (!startDate || !endDate) {
        this.$store.commit('usage/setError', 'INVALID_DATE_RANGE');
        return;
      }
      if (startDate > endDate) {
        this.$store.commit('usage/setError', 'START_DATE_AFTER_END_DATE');
        return;
      }

      this.$store.commit('usage/setError', null);
      this.$store.commit('usage/setFilters', {
        startDate,
        endDate,
        module: this.localFilters.module || null,
        webApp: this.localFilters.webApp || null,
        user: this.localFilters.user || null,
      });
      this.$store.commit('usage/setTvOnly', this.localFilters.tvOnly || false);
      this.fetchPageViews();
      if (this.tab === 1 || this.usageFetched) {
        this.fetchUsage();
      }
    },
    async resetAndFetch() {
      await this.resetFilters();
      this.resetLocalFromStore();
      this.fetchPageViews();
      if (this.tab === 1 || this.usageFetched) {
        this.fetchUsage();
        this.usageFetched = true;
      }
    },
    goToUser(item) {
      if (item && (item.user || item.userId)) {
        this.$router.push({
          name: 'usageUserDetail',
          params: { id: item.userId || item.user },
        });
      }
    },
    downloadCsv(rows, headers, filename) {
      if (!rows || rows.length === 0) return;
      const cols = headers.map((h) => h.value);
      const labels = headers.map((h) => h.text);
      const csvLines = [
        labels.join(','),
        ...rows.map((row) => cols.map((c) => {
          const val = row[c] != null ? String(row[c]) : '';
          return val.includes(',') || val.includes('"') ? `"${val.replace(/"/g, '""')}"` : val;
        }).join(',')),
      ];
      const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `usage-${filename}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    },
  },
};
</script>

<style scoped>
.clickable-rows ::v-deep tbody tr {
  cursor: pointer;
}
</style>
