<template>
   <v-select
    dense
    outlined
    item-value="value"
    item-text="name"
    v-if="isMobile"
    :label="$t('maintenanceTask.line')"
    v-model="line"
    :items="lines"
   ></v-select>
   <v-autocomplete
    dense
    v-else
    outlined
    item-value="value"
    item-text="name"
    :label="$t('maintenanceTask.line')"
    v-model="line"
    :items="lines"
  ></v-autocomplete>
</template>

<script>
export default {
  name: 'LineSelection',
};
</script>
