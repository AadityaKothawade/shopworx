<template>
   <v-select
    dense
    outlined
    item-value="value"
    item-text="name"
    v-if="isMobile"
    :label="$t('maintenanceTask.subline')"
    v-model="subline"
    :items="sublines"
   ></v-select>
   <v-autocomplete
    dense
    v-else
    outlined
    item-value="value"
    item-text="name"
    :label="$t('maintenanceTask.subline')"
    v-model="subline"
    :items="sublines"
    pointer
  ></v-autocomplete>
</template>

<script>
export default {
  name: 'SublineSelection',
};
</script>
