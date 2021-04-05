<template>
  <div class="text-widget">
    <div
      style="height: 100%; font-size: 1.5vw;"
      class="d-flex justify-space-between align-center px-2"
    >
      <div
        style="height: 100%;"
        class="d-flex align-center"
        :style="`font-size: calc(${scale} * 1rem);`"
      >
        <img
          style="height: 90%;"
          class="mr-2 ml-0 mt-1 mb-3"
          :src="require(`@shopworx/assets/logo/${shopworxLogo}.png`)"
        />
        {{ data.title }}
      </div>
      <div :style="`font-size: calc(${scale} * 1rem);`">Shift 1</div>
    </div>
  </div>
</template>

<script>
/* eslint-disable */
export default {
  name: 'dashboard-footer-widget',
  props: ['data', 'scale'],
  computed: {
    shopworxLogo() {
      return this.$vuetify.theme.dark
        ? 'shopworx-dark'
        : 'shopworx-light';
    },
  }
};
</script>
<style>
.text-widget {
  width: 100%;
  height: 100%;
  padding: 5px;
  overflow: hidden;
  background: #fff;
  border-radius: .5rem;
  box-shadow:
    0px 3px 1px -2px rgb(0 0 0 / 20%),
    0px 2px 2px 0px rgb(0 0 0 / 14%),
    0px 1px 5px 0px rgb(0 0 0 / 12%);
}
</style>