 <template>
  <v-dialog
    v-model="dialog"
    max-width="700px"
    persistent
    scrollable
  >
    <template #activator="{ on }">
      <v-btn
        small
        v-on="on"
        class="text-none"
        color="primary"
      >
        <v-icon small left>mdi-playlist-check</v-icon>
        {{ $t('downtime.assignReason') }}
      </v-btn>
    </template>
    <v-form ref="form" lazy-validation>
      <v-card>
        <v-card-title>
          <span class="headline">{{ $t('downtime.assignReasonTitle') }}</span>
          <v-spacer></v-spacer>
          <v-btn icon small @click="dialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-card-text>
          <v-data-table
            :headers="headers"
            :items="selectedDowntimes"
            item-key="_id"
            disable-pagination
            hide-default-footer
          >
            <template #item="{ item }">
              <tr>
                <td>{{ item.machinename }}</td>
                <td>{{ item.shiftName }}</td>
                <td>
                  {{ new Date(item.downtimestart).toLocaleTimeString() }}
                </td>
                <td v-if="item.status !== 'inProgress'">
                  {{ new Date(item.downtimeend).toLocaleTimeString() }}
                </td>
                <td v-else>
                  {{ $t('downtime.na') }}
                </td>
                <td v-if="item.status !== 'inProgress'">
                  {{ duration(item.downtimeduration) }}
                </td>
                <td v-else>
                  {{ $t('downtime.ongoing') }}
                </td>
              </tr>
            </template>
          </v-data-table>
          <v-select dense outlined clearable label="Department" :items="departments"
            v-model="selectedDepartment" class="mt-4" />
          <v-autocomplete
            dense
            filled
            clearable
            hide-details
            return-object
            :label="$t('downtime.reason')"
            class="mt-4"
            :items="filteredReasons"
            item-text="reasonname"
            item-value="reasoncode"
            v-model="selectedReason"
            @change="checkSelection"
          >
            <template #selection="data">
              {{ data.item.reasoncode }} | {{ data.item.reasonname }}
            </template>
            <template #item="data">
              <v-list-item-content>
                <v-list-item-title>
                  {{ data.item.reasoncode }} |
                  {{ data.item.reasonname }} |
                  {{ data.item.category }} |
                  {{ data.item.department }}
                </v-list-item-title>
              </v-list-item-content>
            </template>
          </v-autocomplete>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            color="primary"
            class="text-none"
            @click="saveReasons"
            :disabled="btnDisable"
            :loading="saving"
          >
            {{ $t('downtime.save') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-form>
  </v-dialog>
</template>
<script>
import { mapState, mapActions, mapMutations } from 'vuex';

export default {
  name: 'AssignReasonDialog',
  data() {
    return {
      dialog: false,
      saving: false,
      selectedReason: null,
      selectedDepartment: null, // ADD THIS
      btnDisable: false,
      toggleHide: false,
      downtimes: [],
      headers: [
        {
          text: this.$t('downtime.machine'),
          value: 'machinename',
        },
        {
          text: this.$t('downtime.shift'),
          value: 'shiftName',
        },
        {
          text: this.$t('downtime.from'),
          value: 'downtimestart',
        },
        {
          text: this.$t('downtime.to'),
          value: 'downtimeend',
        },
        {
          text: this.$t('downtime.duration'),
          value: 'downtimeduration',
        },
      ],
    };
  },
  computed: {
    ...mapState('downtimeLog', [
      'downtimeReasons',
      'selectedDowntimes',
    ]),

    // Unique departments
    departments() {
      return [...new Set(this.downtimeReasons.map((r) => r.department))];
    },

    // Filtered reasons based on department
    filteredReasons() {
      if (!this.selectedDepartment) return this.downtimeReasons;
      return this.downtimeReasons.filter(
        (r) => r.department === this.selectedDepartment,
      );
    },
  },
  created() {
    this.checkSelection();
  },
  methods: {
    ...mapMutations('downtimeLog', ['setSelectedDowntimes', 'setToggleSelection']),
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
    duration(value) {
      const d = value;
      const h = Math.floor(d / 3600);
      const m = Math.floor((d % 3600) / 60);
      const s = Math.floor((d % 3600) % 60);
      return `${h.toString().padStart(2, 0)}:${m
        .toString()
        .padStart(2, 0)}:${s.toString().padStart(2, 0)}`;
    },
    checkSelection() {
      if (!this.selectedReason) {
        this.btnDisable = true;
      } else {
        this.btnDisable = false;
      }
    },
    async saveReasons() {
      this.saving = true;
      const payload = {
        reasonname: this.selectedReason.reasonname,
        reasoncode: this.selectedReason.reasoncode,
        category: this.selectedReason.category,
        department: this.selectedReason.department,
      };

      const isPlanned = this.getPlannedValue(this.selectedReason);

      if (isPlanned !== null) {
        payload.isPlanned = isPlanned;
      }

      this.selectedDowntimes.forEach(async (item) => {
        await this.updateReason({
          // eslint-disable-next-line
          id: item._id,
          payload,
        });
      });
      this.setSelectedDowntimes([]);
      this.setToggleSelection(this.toggleHide);
      this.saving = false;
      this.dialog = false;
    },
  },
  watch: {
    selectedDepartment() {
      this.selectedReason = null;
    },
  },
};
</script>
