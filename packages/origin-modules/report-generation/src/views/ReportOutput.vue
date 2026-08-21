<template>
  <div class="report-output" style="height:100%;overflow-y:auto">
    <portal to="app-header">
      <v-btn icon small @click="goBack">
        <v-icon>mdi-arrow-left</v-icon>
      </v-btn>
      <v-icon left color="green">
        mdi-play-circle-outline
      </v-icon>
      <span class="font-weight-bold">Report Output</span>
      <v-spacer />
      <v-btn small text color="primary" @click="goToEdit">
        <v-icon left small>mdi-pencil</v-icon>Edit
      </v-btn>
    </portal>

    <v-container fluid class="pa-4 pa-md-6">
      <v-card class="mb-4 elevation-2 rounded-lg">
        <v-card-text class="pa-4">
          <div class="d-flex align-center">
            <v-avatar color="primary" size="48" class="mr-4">
              <v-icon dark>mdi-file-chart-outline</v-icon>
            </v-avatar>
            <div class="flex-grow-1">
              <h2 class="text-h6">
                {{ reportName || 'Report' }}
              </h2>
              <p class="text-body-2 grey--text mb-0">
                {{ description }}
              </p>
            </div>
            <v-chip small :color="rtColor" dark>
              {{ reportRenderType }}
            </v-chip>
          </div>
        </v-card-text>
      </v-card>

      <v-card class="mb-4 elevation-2 rounded-lg">
        <v-card-title class="pb-2">
          <v-icon left small color="indigo">
            mdi-tune-variant
          </v-icon>
          <span class="text-subtitle-1">
            Runtime Parameters
          </span>
        </v-card-title>
        <v-card-text>
          <v-row dense>
            <v-col
              v-for="param in allParams"
              :key="param"
              cols="12" sm="6" md="4"
            >
              <v-text-field
                v-model="localParams[param]"
                :label="param"
                outlined dense
                @input="onParamChange"
              />
            </v-col>
            <v-col v-if="!allParams.length" cols="12">
              <div class="text-center py-3 grey--text">
                No parameters required
              </div>
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
          <v-spacer />
          <v-btn
            color="success" depressed
            :loading="isExecuting"
            :disabled="!canExecute"
            class="action-btn px-6"
            @click="handleExecute"
          >
            <v-icon left>mdi-play</v-icon>Execute
          </v-btn>
        </v-card-actions>
      </v-card>

      <v-alert
        v-if="executeError" type="error"
        dense outlined dismissible class="mb-4"
      >{{ executeError }}</v-alert>

      <v-card v-if="executeResult" class="elevation-2 rounded-lg">
        <v-card-title class="pb-2">
          <v-icon left small color="green">
            mdi-check-circle
          </v-icon>
          <span class="text-subtitle-1">Result</span>
          <v-spacer />
          <!-- Report metadata -->
          <v-chip
            v-if="reportMeta && reportMeta.records"
            small outlined color="primary" class="mr-2"
          >
            {{ reportMeta.records }} records
          </v-chip>
          <v-btn-toggle
            v-model="viewMode"
            mandatory dense
            color="primary"
            class="mr-2"
          >
            <v-btn small value="table">
              <v-icon small left>mdi-table</v-icon>Table
            </v-btn>
            <v-btn small value="json">
              <v-icon small left>mdi-code-json</v-icon>JSON
            </v-btn>
            <v-btn small value="csv">
              <v-icon small left>mdi-file-delimited</v-icon>CSV
            </v-btn>
          </v-btn-toggle>
          <v-btn icon small @click="downloadResult" title="Download">
            <v-icon small>mdi-download</v-icon>
          </v-btn>
          <v-btn icon small @click="copyResult" title="Copy">
            <v-icon small>mdi-content-copy</v-icon>
          </v-btn>
        </v-card-title>
        <!-- Report description bar -->
        <div
          v-if="reportMeta && reportMeta.name"
          class="px-4 pb-2"
        >
          <v-chip small color="indigo lighten-5" text-color="indigo" class="mr-2">
            <v-icon left x-small>mdi-file-document</v-icon>
            {{ reportMeta.name }}
          </v-chip>
          <v-chip
            v-if="reportMeta.aggFunc"
            x-small outlined class="mr-2"
          >
            Agg: {{ reportMeta.aggFunc }}
          </v-chip>
        </div>
        <v-divider />

        <!-- Table View -->
        <v-card-text v-if="viewMode === 'table'" class="pa-0">
          <div v-if="tableData.length" class="table-wrapper">
            <v-simple-table dense class="result-table">
              <thead>
                <tr>
                  <th
                    v-for="col in tableColumns"
                    :key="col"
                    class="text-left"
                  >{{ tableColumnDescriptions[col] || col }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, idx) in tableData" :key="idx">
                  <td v-for="col in tableColumns" :key="col">
                    {{ row[col] != null ? row[col] : '-' }}
                  </td>
                </tr>
              </tbody>
            </v-simple-table>
          </div>
          <div v-else class="text-center pa-6 grey--text">
            <v-icon color="grey">mdi-table-off</v-icon>
            <div class="mt-2">No tabular data found</div>
          </div>
          <div
            v-if="tableData.length"
            class="pa-2 text-caption grey--text text-right"
          >
            {{ tableData.length }} rows × {{ tableColumns.length }} columns
          </div>
        </v-card-text>

        <!-- JSON View -->
        <v-card-text v-if="viewMode === 'json'" class="pa-0">
          <pre class="result-json pa-4"><code>{{
            formattedResult
          }}</code></pre>
        </v-card-text>

        <!-- CSV View -->
        <v-card-text v-if="viewMode === 'csv'" class="pa-0">
          <pre class="result-csv pa-4"><code>{{
            csvResult
          }}</code></pre>
        </v-card-text>
      </v-card>

      <v-card
        v-if="!executeResult && !isExecuting"
        class="elevation-1 rounded-lg"
      >
        <v-card-text class="text-center py-12">
          <v-icon size="64" color="grey lighten-1">
            mdi-chart-box-outline
          </v-icon>
          <h3 class="text-h6 grey--text mt-4">
            No output yet
          </h3>
          <p class="text-body-2 grey--text">
            Fill in parameters and click Execute
          </p>
        </v-card-text>
      </v-card>
    </v-container>
  </div>
</template>

<script>
import {
  mapState,
  mapGetters,
  mapActions,
  mapMutations,
} from 'vuex';

export default {
  name: 'ReportOutput',
  data() {
    return { localParams: {}, viewMode: 'table' };
  },
  computed: {
    ...mapState('reportGeneration', [
      'reportName',
      'description',
      'reportRenderType',
      'generatedReport',
      'isSaved',
      'executeResult',
      'isExecuting',
      'executeError',
    ]),
    ...mapGetters('reportGeneration', [
      'canExecute',
      'designParamsList',
      'velocityParamsList',
    ]),
    allParams() {
      const d = this.designParamsList || [];
      const v = this.velocityParamsList || [];
      return [...new Set([...d, ...v])];
    },
    rtColor() {
      const m = { JSON: 'blue', HTML: 'orange', PDF: 'red' };
      return m[this.reportRenderType] || 'grey';
    },
    formattedResult() {
      if (!this.executeResult) return '';
      if (typeof this.executeResult === 'string') {
        try {
          return JSON.stringify(
            JSON.parse(this.executeResult), null, 2,
          );
        } catch (e) { return this.executeResult; }
      }
      return JSON.stringify(this.executeResult, null, 2);
    },
    parsedResult() {
      if (!this.executeResult) return null;
      let data = this.executeResult;
      // If it's a string, parse it
      if (typeof data === 'string') {
        try { data = JSON.parse(data); } catch (e) { return null; }
      }
      // If data has a reportData key that is a string, parse it again
      if (data && typeof data.reportData === 'string') {
        try {
          const inner = JSON.parse(data.reportData);
          return inner;
        } catch (e) { /* keep as is */ }
      }
      // If the result itself is a string after first parse (double-encoded)
      if (typeof data === 'string') {
        try { data = JSON.parse(data); } catch (e) { return null; }
      }
      return data;
    },
    reportMeta() {
      const parsed = this.parsedResult;
      if (!parsed) return null;
      return {
        name: parsed.name || '',
        aggFunc: parsed.aggFunc || '',
        records: parsed.records || 0,
        cols: parsed.cols || [],
      };
    },
    tableData() {
      const parsed = this.parsedResult;
      if (!parsed) return [];
      // Direct array
      if (Array.isArray(parsed)) return parsed;
      // Object with reportData array
      if (Array.isArray(parsed.reportData)) return parsed.reportData;
      // Try to find first array property with objects
      const keys = Object.keys(parsed);
      for (let i = 0; i < keys.length; i += 1) {
        const val = parsed[keys[i]];
        if (Array.isArray(val) && val.length && typeof val[0] === 'object') {
          return val;
        }
      }
      // If reportData is a string containing JSON array
      if (typeof parsed.reportData === 'string') {
        try {
          const inner = JSON.parse(parsed.reportData);
          if (Array.isArray(inner)) return inner;
          if (inner && Array.isArray(inner.reportData)) return inner.reportData;
        } catch (e) { /* ignore */ }
      }
      return [];
    },
    tableColumns() {
      if (!this.tableData.length) return [];
      // Use cols metadata if available for friendly descriptions
      const meta = this.reportMeta;
      if (meta && meta.cols && meta.cols.length) {
        return meta.cols.map((c) => c.name);
      }
      // Fallback: collect all unique keys from all rows
      const cols = new Set();
      this.tableData.forEach((row) => {
        Object.keys(row).forEach((k) => cols.add(k));
      });
      return [...cols];
    },
    tableColumnDescriptions() {
      const meta = this.reportMeta;
      if (!meta || !meta.cols) return {};
      const map = {};
      meta.cols.forEach((c) => { map[c.name] = c.description || c.name; });
      return map;
    },
    csvResult() {
      if (!this.tableData.length || !this.tableColumns.length) {
        return 'No data available';
      }
      const header = this.tableColumns
        .map((col) => this.tableColumnDescriptions[col] || col)
        .join(',');
      const rows = this.tableData.map((row) => this.tableColumns.map((col) => {
        const val = row[col];
        if (val == null) return '';
        const str = String(val);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      }).join(',')).join('\n');
      return `${header}\n${rows}`;
    },
  },
  created() {
    if (!this.generatedReport || !this.isSaved) {
      this.$router.push({ name: 'reportGeneration' });
      return;
    }
    // Set default param values
    const now = new Date();
    const yesterday = new Date(now.getTime() - 86400000);
    const formatDate = (d) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${y}${m}${dd}`;
    };
    const activeSite = this.$store.state.user.activeSite || '';
    this.allParams.forEach((p) => {
      const key = p.toLowerCase();
      if (key === 'siteid' || key === 'site_id') {
        this.$set(this.localParams, p, String(activeSite));
      } else if (key === 'start' || key === 'startdate' || key === 'start_date') {
        this.$set(this.localParams, p, formatDate(yesterday));
      } else if (key === 'end' || key === 'enddate' || key === 'end_date') {
        this.$set(this.localParams, p, formatDate(now));
      } else {
        this.$set(this.localParams, p, '');
      }
    });
  },
  methods: {
    ...mapActions('reportGeneration', ['executeReport']),
    ...mapMutations('reportGeneration', [
      'setExecuteParams',
    ]),
    goBack() {
      this.$router.push({ name: 'reportGeneration' });
    },
    goToEdit() {
      this.$router.push({ name: 'reportEdit' });
    },
    onParamChange() {
      this.setExecuteParams({ ...this.localParams });
    },
    handleExecute() {
      this.setExecuteParams({ ...this.localParams });
      this.executeReport();
    },
    copyResult() {
      if (navigator.clipboard) {
        let content = this.formattedResult;
        if (this.viewMode === 'csv') content = this.csvResult;
        navigator.clipboard.writeText(content);
      }
    },
    downloadResult() {
      let content = '';
      let filename = '';
      let type = '';
      if (this.viewMode === 'csv') {
        content = this.csvResult;
        filename = `${this.reportName || 'report'}.csv`;
        type = 'text/csv';
      } else if (this.viewMode === 'json') {
        content = this.formattedResult;
        filename = `${this.reportName || 'report'}.json`;
        type = 'application/json';
      } else {
        // Table view - download as CSV
        content = this.csvResult;
        filename = `${this.reportName || 'report'}.csv`;
        type = 'text/csv';
      }
      const blob = new Blob([content], { type });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    },
  },
};
</script>

<style scoped>
.report-output {
  min-height: 100%;
}
.theme--light .report-output {
  background: linear-gradient(
    135deg, #f5f7fa 0%, #e8edf5 100%
  );
}
.theme--dark .report-output {
  background: linear-gradient(
    135deg, #1e1e1e 0%, #2d2d2d 100%
  );
}
.result-json {
  background: #1e1e2e;
  color: #a6e3a1;
  font-family: 'Consolas', monospace;
  font-size: 12px;
  line-height: 1.6;
  overflow-x: auto;
  max-height: 500px;
  margin: 0;
  white-space: pre-wrap;
}
.result-csv {
  background: #1e1e2e;
  color: #89dceb;
  font-family: 'Consolas', monospace;
  font-size: 12px;
  line-height: 1.6;
  overflow-x: auto;
  max-height: 500px;
  margin: 0;
  white-space: pre;
}
.table-wrapper {
  max-height: 500px;
  overflow: auto;
}
.theme--light .result-table th {
  background: #f5f5f5 !important;
  position: sticky;
  top: 0;
  z-index: 1;
  font-weight: 600;
  white-space: nowrap;
}
.theme--dark .result-table th {
  background: #333333 !important;
  position: sticky;
  top: 0;
  z-index: 1;
  font-weight: 600;
  white-space: nowrap;
}
.result-table td {
  white-space: nowrap;
  max-width: 250px;
  overflow: hidden;
  text-overflow: ellipsis;
}
.action-btn {
  text-transform: none;
  font-weight: 600;
  border-radius: 8px;
}
</style>
