<template>
  <v-expansion-panels>
    <v-expansion-panel-content style="width:100%">
      <template #header>
        <span v-text="title"></span>
      </template>
      <v-card flat class="transparent">
        <v-layout
          row
          wrap
          v-for="(item, i) in rec"
          :key="i"
        >
          <v-flex xs12>
            <file-card :item="item"></file-card>
          </v-flex>
        </v-layout>
      </v-card>
    </v-expansion-panel-content>
  </v-expansion-panels>
</template>

<script>
import FileCard from './FileCard.vue';

export default {
  name: 'Record',
  components: {
    FileCard,
  },
  props: {
    title: {
      type: String,
      required: true,
    },
    rec: {
      type: Array,
      required: true,
    },
  },
};
</script>
