<template>
  <v-card
    v-if="machineOptions.length"
    flat
    class="sw-card secondary"
    style="height:100%; border-radius:10px;"
  >
    <div class="sw-body">
      <div class="sw-label">
        {{ isLineDashboard ? 'Select Line' : 'Select Machine' }}
      </div>
      <v-select
        v-model="machineVal"
        :items="machineOptions"
        item-text="name"
        item-value="value"
        class="sw-select"
        dense
        solo
        flat
        hide-details
        background-color="transparent"
      />
    </div>
  </v-card>
</template>

<script>
import { mapActions, mapMutations, mapState } from 'vuex';

const LINE_SUFFIX = /-(in|mid|out|final)$/i;
const stripSuffix = (name) => (name || '').replace(LINE_SUFFIX, '');

export default {
  name: 'SelectionWidget',
  props: { widgetData: { type: Object, required: true } },
  computed: {
    ...mapState('indoramaMachineDashboard/dashboard', ['isLineDashboard']),
    ...mapState('indoramaMachineDashboard/machine', ['machineName', 'machineData']),
    machineOptions() {
      if (this.isLineDashboard) {
        return (this.machineData || []).reduce((opts, m) => {
          const line = {
            name: stripSuffix(m.linename),
            value: stripSuffix(m.machinename),
          };
          if (!opts.some((o) => o.value.toLowerCase() === line.value.toLowerCase())) {
            opts.push(line);
          }
          return opts;
        }, []);
      }
      return (this.machineData || []).map((m) => ({
        name: m.machinename,
        value: m.machinename,
      }));
    },
    machineVal: {
      get() { return this.machineName; },
      async set(val) {
        this.SET_SELECTED_MACHINE(val);
        await this.GET_DASHBOARD_DATA();
      },
    },
  },
  methods: {
    ...mapMutations('indoramaMachineDashboard/machine', ['SET_SELECTED_MACHINE']),
    ...mapActions('indoramaMachineDashboard/dashboard', ['GET_DASHBOARD_DATA']),
  },
};
</script>

<style>
.sw-card {
  display: flex;
  align-items: stretch;
}

.sw-body {
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 100%;
  height: 100%;
  padding: 4px 14px 0;
  box-sizing: border-box;
  overflow: hidden;
}

.sw-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  line-height: 1;
  margin-bottom: 1px;
}

/* Override Vuetify v-select internals to fit the compact toolbar */
.sw-select {
  margin: 0 !important;
  padding: 0 !important;
}

.sw-select .v-input__control {
  min-height: 28px !important;
}

.sw-select .v-input__slot {
  padding: 0 !important;
  min-height: 28px !important;
  box-shadow: none !important;
}

.sw-select .v-select__selection {
  color: white !important;
  font-size: 15px !important;
  font-weight: 700 !important;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sw-select .v-select__slot > .v-label {
  color: rgba(255,255,255,0.6) !important;
  font-size: 13px !important;
}

.sw-select .v-input__append-inner .v-icon {
  color: rgba(255,255,255,0.8) !important;
}

.sw-select input {
  color: white !important;
  font-size: 15px !important;
  caret-color: white !important;
}
</style>
