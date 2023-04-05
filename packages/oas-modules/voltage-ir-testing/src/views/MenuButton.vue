<template>
  <div>
    <v-row v-if="label">
      <div class="text-caption font-weight-medium pl-2">{{ label }}</div>
    </v-row>
    <v-row v-if = "items" class="d-flex justify-space-between">
      <div v-for="(item) in items" :key="item.index">
        <v-btn elevation="5"
  small v-if="item.index == selectedItem.index" color="secondary"
        class="text-none mr-2">{{item.modulename}}</v-btn>
        <v-btn v-else class="text-none mr-2"
        elevation="5"
      color="secondary"
  outlined
  small>{{item.modulename}}</v-btn>
      </div>
    </v-row>
  </div>
</template>

<script>
export default {
  name: 'menu-button',
  props: {
    label: String,
    items: Array,
    selectedItem: Object,
  },
  data() {
    return {
      select: null,
    };
  },
};
</script>
