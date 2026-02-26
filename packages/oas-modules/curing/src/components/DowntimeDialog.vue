<template>
  <v-dialog
    persistent
    scrollable
    v-model="dialog"
    max-width="900px"
    transition="dialog-transition"
  >
    <v-card>
      <v-card-title v-if="record">
        <v-row class="text-center">
          <v-col>
            <div>
              Downtime start
            </div>
            <div>
            {{ new Date(record.downtimestart).toLocaleTimeString('en-GB') }}
            </div>
          </v-col>
          <v-col>
            <div>
              Downtime end
            </div>
            <div v-if="record.status === 'inProgress'">
              -
            </div>
            <div v-else>
            {{ new Date(record.downtimeend).toLocaleTimeString('en-GB') }}
            </div>
          </v-col>
          <v-col>
            <div>
              Downtime duration
            </div>
            <div v-if="record.status === 'inProgress'">
              -
            </div>
            <div v-else>
            {{ duration(record) }}
            </div>
          </v-col>
        </v-row>
      </v-card-title>
      <v-card-text v-if="loading">
        Loading...
      </v-card-text>
      <v-card-text v-else>
        <v-chip-group
          column
          :disabled="saving"
          active-class="primary"
          v-model="selectedReason"
        >
          <v-chip
            :key="n"
            label
            large
            class="ma-2"
            :value="reason.reasonname"
            v-for="(reason, n) in reasons"
          >
            {{ reason.reasonname }}
          </v-chip>
        </v-chip-group>
      </v-card-text>
      <v-divider></v-divider>
      <v-card-actions>
        <v-row class="ma-0 pa-0">
          <v-col class="ma-0 pa-0 mr-2">
            <v-btn
              block
              :disabled="saving"
              @click="$router.push({ name: 'curing' })"
            >
              Back
            </v-btn>
          </v-col>
          <v-col class="ma-0 pa-0">
            <v-btn
              block
              color="primary"
              @click="submit"
              :loading="saving"
              :disabled="!selectedReason"
            >
              Submit
            </v-btn>
          </v-col>
        </v-row>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  name: 'DowntimeDialog',
  props: {
    value: {
      type: Boolean,
      required: true,
    },
    record: {
      type: Object,
      default: () => null,
    },
  },
  data() {
    return {
      saving: false,
      loading: false,
      reasons: [],
      selectedReason: null,
    };
  },
  computed: {
    dialog: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit('input', val);
      },
    },
  },
  methods: {
    ...mapActions('curing', ['fetchDowntimeReasons', 'updateReason']),
    duration(item) {
      const d = item.downtimeduration;
      const h = Math.floor(d / 3600);
      const m = Math.floor((d % 3600) / 60);
      const s = Math.floor((d % 3600) % 60);
      return `${h.toString().padStart(2, 0)}:${m.toString().padStart(2, 0)}:${s.toString().padStart(2, 0)}`;
    },
    async submit() {
      this.saving = true;
      const payload = {
        reasonname: this.selectedReason,
      };
      const updated = await this.updateReason({
        // eslint-disable-next-line
        id: this.record._id,
        payload,
      });
      if (updated) {
        this.dialog = false;
        this.$emit('updated', true);
        this.selectedReason = null;
      } else {
        this.dialog = false;
        this.$emit('updated', false);
      }
      this.saving = false;
    },
  },
  watch: {
    async dialog(val) {
      if (val) {
        this.loading = true;
        this.reasons = await this.fetchDowntimeReasons();
        this.loading = false;
      }
    },
  },
};
</script>
