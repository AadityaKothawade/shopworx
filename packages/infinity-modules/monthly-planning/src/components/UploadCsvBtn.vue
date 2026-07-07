<template>
  <span>
    <v-btn
      small
      outlined
      color="primary"
      class="text-none mr-2"
      @click="triggerUpload"
    >
      <v-icon left small>mdi-upload</v-icon>
      Upload CSV
    </v-btn>
    <input
      ref="fileInput"
      type="file"
      accept=".csv"
      style="display: none;"
      @change="onFileSelected"
    />

    <v-snackbar v-model="snackbar" :color="snackColor" timeout="4000" top>
      <v-icon left dark small>{{ snackIcon }}</v-icon>
      {{ snackText }}
    </v-snackbar>
  </span>

</template>

<script>
import { mapActions } from 'vuex';

export default {
  name: 'UploadCsvBtn',
  data() {
    return {
      snackbar: false,
      snackText: '',
      snackColor: 'success',
      snackIcon: 'mdi-check-circle',
    };
  },
  methods: {
    ...mapActions('monthlyPlanning', ['submitMonthlyPlan']),
    triggerUpload() {
      this.$refs.fileInput.value = '';
      this.$refs.fileInput.click();
    },
    onFileSelected(event) {
      const file = event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        this.parseCsv(e.target.result);
      };
      reader.readAsText(file);
    },
    async parseCsv(text) {
      const lines = text.trim().split('\n');
      if (lines.length < 2) {
        this.showSnack('CSV must have header + at least 1 row', 'error');
        return;
      }
      const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
      const records = [];
      for (let i = 1; i < lines.length; i += 1) {
        const values = lines[i].split(',').map((v) => v.trim());
        if (values.length < headers.length) {
          // skip invalid row
        } else {
          const row = {};
          headers.forEach((h, idx) => {
            row[h] = values[idx];
          });
          if (!row.partname || !row.quantity || !row.monthyear) {
            // skip incomplete row
          } else {
            const qty = Number(row.quantity) || 0;
            const wt = parseFloat(row.netweight || '0') || 0;
            const tonnage = qty && wt ? ((qty * wt) / 1000000).toFixed(3) : '0.000';
            const assetId = this.$store.state.helper.selectedAssetId
              || this.$store.state.helper.assetId
              || 0;
            records.push({
              partname: row.partname,
              color: row.color || '',
              quantity: qty,
              netweight: row.netweight || '',
              productionintonnage: tonnage,
              monthyear: row.monthyear,
              machinename: row.machinename || '',
              assetid: assetId,
            });
          }
        }
      }
      if (!records.length) {
        this.showSnack('No valid records found in CSV', 'error');
        return;
      }
      try {
        await this.submitMonthlyPlan(records);
        this.showSnack(
          `${records.length} records uploaded successfully`,
          'success',
        );
        this.$emit('uploaded');
      } catch (e) {
        this.showSnack('Failed to upload records', 'error');
      }
    },
    showSnack(text, type) {
      this.snackText = text;
      this.snackColor = type === 'error' ? 'error' : 'success';
      this.snackIcon = type === 'error'
        ? 'mdi-alert-circle' : 'mdi-check-circle';
      this.snackbar = true;
    },
  },
};
</script>
