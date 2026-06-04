<template>
  <v-card
    flat
    dark
    outlined
    rounded="lg"
    height="100%"
    color="#0e1824"
    class="flex text-uppercase"
  >
    <v-card-title
      color="primary"
      :style="`padding: calc(${scale} * 0.4rem); line-height: calc(${scale} * 0.75rem)`"
      class="font-weight-bold" style="background: #295692;"
    >
      <span :style="`font-size: calc(${scale} * 0.7rem);`">
        {{ title }}
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 0.25rem);`"
      style="height: 90%; line-height: normal;"
    >
      <WidgetLoading v-if="loading" />
    </v-card-text>
  </v-card>
</template>

<script>
import WidgetLoading from '../WidgetLoading.vue';

export default {
  name: 'SummaryWidget',
  props: {
    title: {
      type: String,
      default: '',
    },
    meter: {
      type: Object,
    },
    scale: {
      type: Number,
      default: 1,
    },
    unit: {
      type: String,
    },
  },
  components: {
    WidgetLoading,
  },
  data() {
    return {
      loading: false,
    };
  },
  computed: {},
  mounted() {
    this.fetchData();
  },
  methods: {
    async fetchData() {
      this.loading = true;
      this.loading = false;
    },
  },
};
</script>
