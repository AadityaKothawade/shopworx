<template>
  <v-container fluid>
    <v-btn text small class="mb-4" @click="$router.back()">
      {{ $t('usage.back') }}
    </v-btn>
    <v-card v-if="userPageViews.length > 0" outlined>
      <v-card-title>
        {{ $t('usage.pageVisits') }}
        <v-spacer />
        <v-btn icon small :title="$t('usage.downloadCsv')" @click="downloadPageVisitsCsv">
          <v-icon small>mdi-download</v-icon>
        </v-btn>
      </v-card-title>
      <v-data-table
        :headers="pageVisitHeaders"
        :items="formattedPageViews"
        :loading="pageViewLoading"
        dense
        disable-sort
        class="elevation-0"
      />
    </v-card>

    <v-card outlined class="mt-4">
      <v-card-title>
        {{ $t('usage.userActivity', { user: displayUserName }) }}
        <v-spacer />
        <v-btn icon small :title="$t('usage.downloadCsv')" @click="downloadActivityCsv">
          <v-icon small>mdi-download</v-icon>
        </v-btn>
      </v-card-title>
      <v-data-table
        :headers="headers"
        :items="userRecords"
        :loading="loading"
        dense
        disable-sort
        class="elevation-0"
      />
    </v-card>
  </v-container>
</template>

<script>
import { mapState, mapGetters } from 'vuex';
import { normalizeRecord } from '../utils/uriToAppMap';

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
  name: 'UsageUserDetail',
  props: {
    id: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      headers: [
        { text: this.$t('usage.app'), value: 'app' },
        { text: this.$t('usage.accessedAt'), value: 'accessedAt' },
      ],
      pageVisitHeaders: [
        { text: this.$t('usage.module'), value: 'app' },
        { text: this.$t('usage.pageName'), value: 'pageName' },
        { text: this.$t('usage.duration'), value: 'duration' },
        { text: this.$t('usage.activeTime'), value: 'activeTime' },
        { text: this.$t('usage.visitedAt'), value: 'visitedAt' },
      ],
    };
  },
  computed: {
    ...mapState('usage', ['records', 'loading', 'pageViews', 'pageViewLoading']),
    ...mapGetters('usage', ['getUserName', 'webAppLookup', 'webAppModuleLookup']),
    userId() {
      return this.id;
    },
    displayUserName() {
      return this.getUserName(this.userId) || this.userId;
    },
    userRecords() {
      return this.records
        .map(normalizeRecord)
        .filter((r) => r !== null)
        .filter((r) => {
          const userIdStr = String(r.user);
          return userIdStr === this.userId || this.getUserName(userIdStr) === this.userId;
        })
        .map((r) => {
          const userIdStr = String(r.user);
          const username = this.getUserName(userIdStr);
          return {
            app: r.app || '-',
            accessedAt: r.createdTimestamp || '-',
            user: username,
          };
        });
    },
    userPageViews() {
      return this.pageViews.filter((pv) => {
        const uid = String(pv.userId);
        return uid === this.userId || this.getUserName(uid) === this.userId;
      });
    },
    formattedPageViews() {
      return this.userPageViews.map((pv) => {
        const info = this.resolvePageInfo(pv.URI, pv.pageName);
        const uri = pv.URI || '';
        const noSlash = uri.startsWith('/') ? uri.substring(1) : uri;
        const moduleDesc = this.webAppModuleLookup[uri]
          || this.webAppModuleLookup[noSlash]
          || this.webAppModuleLookup[`/${noSlash}`]
          || (info && info.appName)
          || this.normalizeAppName(pv.app);
        return {
          pageName: (info && info.pageName) || pv.pageName || pv.URI || '-',
          app: moduleDesc,
          duration: formatDuration(pv.durationMs),
          activeTime: formatDuration(pv.activeMs),
          visitedAt: pv.enterTimestamp
            ? new Date(pv.enterTimestamp).toLocaleString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
              hour12: true,
            })
            : '-',
        };
      });
    },
  },
  methods: {
    normalizeAppName(raw) {
      if (!raw) return '-';
      const map = {
        infinity: 'Infinity',
        oas: 'OAS',
        origin: 'Origin',
        'origin-idap': 'Origin',
        dashboards: 'Dashboard',
        'dashboard-viewer': 'Dashboard',
        'maintenance-app': 'Maintenance',
      };
      const lower = raw.toLowerCase();
      if (map[lower]) return map[lower];
      return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
    },
    downloadCsv(rows, headers, filename) {
      const headerRow = headers.map((h) => h.text).join(',');
      const dataRows = rows.map((row) => {
        const cells = headers.map((h) => {
          const val = row[h.value] ?? '';
          return `"${String(val).replace(/"/g, '""')}"`;
        });
        return cells.join(',');
      });
      const csv = [headerRow, ...dataRows].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    },
    downloadPageVisitsCsv() {
      this.downloadCsv(
        this.formattedPageViews,
        this.pageVisitHeaders,
        `page-visits-${this.displayUserName}.csv`,
      );
    },
    downloadActivityCsv() {
      this.downloadCsv(
        this.userRecords,
        this.headers,
        `activity-${this.displayUserName}.csv`,
      );
    },
    resolvePageInfo(uri, routeName) {
      if (!this.webAppLookup) return null;
      const lookup = this.webAppLookup;
      if (uri) {
        if (lookup[uri]) return lookup[uri];
        const withSlash = uri.startsWith('/') ? uri : `/${uri}`;
        if (lookup[withSlash]) return lookup[withSlash];
        const withoutSlash = uri.startsWith('/') ? uri.substring(1) : uri;
        if (lookup[`/${withoutSlash}`]) return lookup[`/${withoutSlash}`];
      }
      if (routeName && lookup[routeName]) return lookup[routeName];
      return null;
    },
  },
};
</script>
