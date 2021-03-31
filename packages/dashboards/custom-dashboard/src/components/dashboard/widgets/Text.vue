<template>
  <div class="clock">
    <h1 style="font-size: 1vw;">
      {{ data.title }}
    </h1>
    <div style="font-size: 1.5vw">
      {{ data.message }}
    </div>
  </div>
</template>

<script>
/* eslint-disable */
export default {
  name: 'text-widget',
  props: ['data'],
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