<template>
  <v-text-field
    label="Message"
    @input="sendData"
    v-model="config.message"
    :rules="[() => !!config.message || 'Message field is required']"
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

  mounted() {
    if (this.data) {
      this.config = { ...this.data };
    } else {
      this.config = {};
    }
    this.$emit('resetValidation');
  },
  methods: {
    sendData() {
      this.$emit('getData', this.config);
    },
  },
};
</script>
