<template>
   <v-select
    dense
    outlined
    item-value="value"
    item-text="name"
    v-if="isMobile"
    :label="$t('maintenanceTask.step')"
    v-model="step"
    :items="steps"
   ></v-select>
   <v-autocomplete
    dense
    v-else
    outlined
    item-value="value"
    item-text="name"
    :label="$t('maintenanceTask.step')"
    v-model="step"
    :items="steps"
  ></v-autocomplete>
</template>

<script>
export default {
  name: 'StepSelection',
};
</script>
