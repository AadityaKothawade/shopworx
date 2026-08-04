<template>
  <v-menu
    v-model="menu"
    offset-y
    :close-on-content-click="false"
    min-width="320"
  >
    <!-- 🔹 Activator -->
    <template v-slot:activator="{ on, attrs }">
      <div
        v-bind="attrs"
        v-on="on"
        class="reason-field"
      >
        {{ downtime.reasoncode }} | {{ downtime.reasonname || 'Select Reason' }}
      </div>
    </template>

    <!-- 🔹 Popup -->
    <v-card class="pa-3">

      <!-- Department -->
    <v-select
      dense
      outlined
      clearable
      label="Department"
      :items="departments"
      v-model="selectedDepartment"
      class="mt-4"
    />

      <!-- Reasons -->
      <v-autocomplete
        dense
        filled
        clearable
        label="Reason"
        return-object
        :loading="loading"
        :disabled="loading"
        :items="filteredReasons"
        item-text="reasonname"
        item-value="reasoncode"
        v-model="selectedReason"
      >
        <template #selection="data">
          {{ data.item.reasoncode }} | {{ data.item.reasonname }} |
          {{ data.item.department }} | {{ data.item.category }}
        </template>

        <template #item="data">
          <v-list-item-content>
            <v-list-item-title>
              {{ data.item.reasoncode }} | {{ data.item.reasonname }} |
              {{ data.item.category }} | {{ data.item.department }}
            </v-list-item-title>
          </v-list-item-content>
        </template>
      </v-autocomplete>

    </v-card>
  </v-menu>
</template>

<script>
import { mapState, mapActions } from 'vuex';

export default {
  name: 'AssignDowntime',

  props: {
    downtime: {
      type: Object,
      required: true,
    },
  },

  data() {
    return {
      loading: false,
      selectedDepartment: null,
      menu: false, // ✅ CONTROL MENU
    };
  },
  mounted() {
    this.selectedDepartment = this.downtime.department || null;
  },
  computed: {
    ...mapState('downtimeLog', ['downtimeReasons']),

    // ✅ Unique departments
    departments() {
      return [...new Set(this.downtimeReasons.map((r) => r.department))];
    },

    // ✅ Filter reasons
    filteredReasons() {
      if (!this.selectedDepartment) return this.downtimeReasons;

      return this.downtimeReasons.filter(
        (r) => r.department === this.selectedDepartment,
      );
    },

    // ✅ Selected reason
    selectedReason: {
      get() {
        return this.downtimeReasons.find(
          (r) => r.reasoncode === this.downtime.reasoncode,
        ) || null;
      },
      async set(val) {
        this.loading = true;

        let payload = {
          reasonname: '',
          reasoncode: '',
          category: '',
          department: '',
        };

        if (val) {
          const {
            reasonname, reasoncode, category, department,
          } = val;
          payload = {
            reasonname, reasoncode, category, department,
          };

          const isPlanned = this.getPlannedValue(val);

          if (isPlanned !== null) {
            payload.isPlanned = isPlanned;
          }
        }

        const records = Array.isArray(this.downtime.groupRecords)
          ? this.downtime.groupRecords
          : [this.downtime];

        await Promise.all(
          records
            .filter((record) => record && record._id)
            .map((record) => this.updateReason({
              id: record._id,
              payload,
            })),
        );

        this.loading = false;

        // ✅ AUTO CLOSE AFTER SELECT
        this.menu = false;
      },
    },
  },

  methods: {
    ...mapActions('downtimeLog', ['updateReason']),
    getPlannedValue(reason) {
      if (!reason || !reason.reasoncode || !reason.reasonname || !reason.department) {
        return null;
      }

      const reasonCode = String(reason.reasoncode).trim().toLowerCase();
      const reasonName = String(reason.reasonname).trim().toLowerCase();
      const department = String(reason.department).trim().toLowerCase();

      const matchedReason = this.downtimeReasons.find((item) => (
        String(item.reasoncode || '').trim().toLowerCase() === reasonCode
        && String(item.reasonname || '').trim().toLowerCase() === reasonName
        && String(item.department || '').trim().toLowerCase() === department
      ));

      if (
        !matchedReason
        || matchedReason.isPlanned === undefined
        || matchedReason.isPlanned === null
      ) {
        return null;
      }

      if (typeof matchedReason.isPlanned === 'boolean') {
        return matchedReason.isPlanned;
      }

      return String(matchedReason.isPlanned).trim().toLowerCase() === 'true';
    },
  },
};
</script>

<style scoped>
.reason-field {
  cursor: pointer;
  padding: 4px 8px;
  border-bottom: 1px dashed #999;
  display: inline-block;
  font-size: 13px;
}
</style>
