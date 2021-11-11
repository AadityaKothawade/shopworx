<template>
  <v-row>
    <v-col cols="12" class="pb-0">
      AVAILABILITY
    </v-col>
    <v-col cols="4" class="pt-0">
      <v-select
        dense
        :items="operatorList"
        v-model="operator"
        hide-details
      ></v-select>
    </v-col>
    <v-col cols="8" class="pt-0">
      <v-text-field
        type="number"
        dense
        v-model.number="num"
        hide-details
      ></v-text-field>
    </v-col>
  </v-row>
</template>

<script>
export default {
  name: 'AvailabilityFilter',
  data() {
    return {
      operator: '',
      operatorList: [{
        text: '<=',
        value: 'lte',
      }, {
        text: '>=',
        value: 'gte',
      }],
      num: '',
    };
  },
};
</script>
