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

      <v-autocomplete
        v-model="machineVal"
        :items="machineOptions"
        :filter="filterMachineOption"
        :menu-props="menuProps"
        item-text="name"
        item-value="value"
        class="sw-select"
        dense
        solo
        flat
        clearable
        hide-details
        hide-selected
        auto-select-first
        open-on-clear
        background-color="transparent"
        prepend-inner-icon="mdi-magnify"
        no-data-text="No machine found"
        :placeholder="isLineDashboard ? 'Search line' : 'Search machine'"
      />
    </div>
  </v-card>
</template>

<script>
import { mapActions, mapMutations, mapState } from 'vuex';

const LINE_SUFFIX = /-(in|mid|out|final)$/i;
const MAX_SEQUENCE = Number.MAX_SAFE_INTEGER;

const cleanText = (value) => `${value || ''}`.trim();
const stripSuffix = (name) => cleanText(name).replace(LINE_SUFFIX, '');

const getSequence = (machine) => {
  const sequence = Number(machine.sequence
    || machine.machinesequence
    || machine.displaysequence
    || machine.sortindex);

  return Number.isFinite(sequence) ? sequence : MAX_SEQUENCE;
};

const sortMachineOptions = (first, second) => {
  if (first.sequence !== second.sequence) {
    return first.sequence - second.sequence;
  }

  return first.name.localeCompare(second.name, undefined, {
    numeric: true,
    sensitivity: 'base',
  });
};

export default {
  name: 'SelectionWidget',
  props: {
    widgetData: {
      type: Object,
      default: null,
    },
  },
  data() {
    return {
      menuProps: {
        maxHeight: 360,
        offsetY: true,
      },
    };
  },
  computed: {
    ...mapState('indoramaMachineDashboard', ['isLineDashboard', 'machineName', 'machineData']),
    machineOptions() {
      const optionsByValue = new Map();

      (this.machineData || []).forEach((machine) => {
        const sequence = getSequence(machine);
        const rawMachineName = cleanText(machine.machinename);
        const rawLineName = cleanText(machine.linename);

        const value = this.isLineDashboard
          ? stripSuffix(rawMachineName || rawLineName)
          : rawMachineName;

        const name = this.isLineDashboard
          ? stripSuffix(rawLineName || rawMachineName)
          : rawMachineName;

        if (!value || !name) return;

        const key = value.toLowerCase();
        const option = {
          name,
          value,
          sequence,
          searchText: `${name} ${value}`.toLowerCase(),
        };

        const existingOption = optionsByValue.get(key);
        if (!existingOption || option.sequence < existingOption.sequence) {
          optionsByValue.set(key, option);
        }
      });

      return Array.from(optionsByValue.values()).sort(sortMachineOptions);
    },
    machineVal: {
      get() {
        return this.machineName;
      },
      async set(val) {
        if (!val || val === this.machineName) return;

        this.SET_SELECTED_MACHINE(val);
        await this.REFRESH_SELECTED_MACHINE_DATA();
      },
    },
  },
  methods: {
    ...mapMutations('indoramaMachineDashboard', ['SET_SELECTED_MACHINE']),
    ...mapActions('indoramaMachineDashboard', ['REFRESH_SELECTED_MACHINE_DATA']),
    filterMachineOption(item, queryText, itemText) {
      const query = cleanText(queryText).toLowerCase();
      if (!query) return true;

      const searchText = cleanText(item.searchText || `${itemText} ${item.value}`).toLowerCase();
      return searchText.includes(query);
    },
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

/* Override Vuetify select/autocomplete internals to fit the compact toolbar */
.sw-select {
  margin: 0 !important;
  padding: 0 !important;
}

.sw-select .v-input__control {
  min-height: 28px !important;
}

.sw-select .v-input__slot {
  padding: 0 6px !important;
  min-height: 28px !important;
  box-shadow: none !important;
}

.sw-select .v-select__selection,
.sw-select .v-select__selection--comma {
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

.sw-select .v-input__prepend-inner,
.sw-select .v-input__append-inner {
  margin-top: 2px !important;
}

.sw-select .v-input__prepend-inner .v-icon,
.sw-select .v-input__append-inner .v-icon {
  color: rgba(255,255,255,0.8) !important;
  font-size: 18px !important;
}

.sw-select input {
  color: white !important;
  font-size: 15px !important;
  caret-color: white !important;
}

.sw-select input::placeholder {
  color: rgba(255,255,255,0.45) !important;
}
</style>
