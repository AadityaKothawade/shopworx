<template>
  <v-select
    multiple
    return-object
    item-text="name"
    v-model="status"
    :items="statusList"
    label="STATUS"
  >
    <template #selection="{ item, attrs, selected }">
      <v-chip
        :key="JSON.stringify(item)"
        v-bind="attrs"
        small
        :input-value="selected"
        :color="color(item.value).color"
      >
        {{ item.name }}
      </v-chip>
    </template>
  </v-select>
</template>

<script>
import {
  mapMutations,
  mapState,
  mapActions,
} from 'vuex';

const FIELD_NAME = 'planstatus';

export default {
  name: 'StatusFilter',
  data() {
    return {
      status: [],
      statusList: [{
        name: 'Not Started',
        value: 'notStarted',
      }, {
        name: 'In Progress',
        value: 'inProgress',
      }, {
        name: 'Complete',
        value: 'complete',
      }],
    };
  },
  created() {
    const selectedStatus = localStorage.getItem('selectedStatus');
    if (selectedStatus) {
      const tempArray = selectedStatus.split(',');
      const resultArray = tempArray.map((item) => item.trim());
      const value = this.statusList.filter((s) => resultArray.includes(s.value));
      if (value) {
        this.status = [...value];
      }
    } else if (this.filter) {
      const value = this.statusList.filter((s) => this.filter.value.includes(s.value));
      if (value) {
        this.status = [...value];
      }
    } else {
      this.status = [...this.statusList];
    }
  },
  computed: {
    ...mapState('productionstore', ['filters', 'plans']),
    filter() {
      return this.filters && this.filters[FIELD_NAME];
    },
  },
  methods: {
    ...mapMutations('productionstore', ['setFilters', 'setPlans']),
    ...mapActions('productionstore', ['fetchPlans']),
    color(status) {
      // console.log('status', status);
      let result = { text: 'notStarted', color: 'info' };
      if (status === 'complete') {
        result = { text: 'complete', color: 'success' };
      } else if (status === 'inProgress') {
        result = { text: 'inProgress', color: 'primary' };
      }
      return result;
    },
    getFilteredData(arrayData) {
      const groupedByProductionOrder = arrayData.reduce((acc, obj) => {
        const productionOrderNo = obj.productionorderno;
        const materialNo = obj.materialnumber;
        const key = `${productionOrderNo}_${materialNo}`;
        if (!acc[key]) {
          acc[key] = [];
        }
        acc[key].push(obj);
        return acc;
      }, {});
      Object.values(groupedByProductionOrder).forEach((items) => {
        const minReservationDate = Math.min(
          ...items
            .filter((item) => item.planstatus !== 'complete')
            .map((item) => parseInt(item.reservationdate, 10)),
        );
        items.forEach((item) => {
          const isComplete = item.planstatus === 'complete';
          const isNotEarliest = parseInt(item.reservationdate, 10) !== minReservationDate;
          item.isDisabled = isComplete || isNotEarliest;
        });
      });
      return arrayData;
    },
    async getStatusFilteredRecords() {
      const filteredRecords = [];
      const machineDetails = JSON.parse(localStorage.getItem('selectedMachineDetails'));
      if (machineDetails.machinename === 'Store') {
        await this.fetchPlans();
        if (this.filters && Object.keys(this.filters).length) {
          const { value } = this.filters;
          const getUpdatedData = this.getFilteredData(this.plans);
          getUpdatedData.forEach((ele) => {
            value.forEach((element) => {
              if (ele.planstatus === element) {
                filteredRecords.push(ele);
              }
            });
          });
          this.setPlans(filteredRecords);
          this.$emit('setPlanslist');
        }
      }
    },
  },
  watch: {
    status: {
      handler(val) {
        if (this.status) {
          const valueObj = {
            value: val.map((s) => s.value),
          };
          console.log('value', [...valueObj.value]);
          localStorage.setItem('selectedStatus', [...valueObj.value]);
          this.setFilters(valueObj);
          this.getStatusFilteredRecords();
        }
      },
    },
  },
};
</script>
