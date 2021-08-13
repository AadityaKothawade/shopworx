<template>
  <v-text-field
    label="Message"
    v-model="config.message"
    @input="sendData"
  ></v-text-field>
</template>

<script>
export default {
  name: 'text-widget-options',
  props: ['data'],
  data() {
    return {
      config: {
        message: '',
      },
    };
  },

  watch: {
    data() {
      this.config = { ...this.data };
    },
  },

  mounted() {
    if (this.data) {
      this.config = { ...this.data };
    } else {
      this.config = {};
    }
  },
  methods: {
    sendData() {
      this.$emit('getData', this.config);
    },
  },
};
</script>
