<template>
  <div style="background: red; border: 1px solid;">
    <p>{{ JSON.stringify(meta) }}</p>
    <p>{{ JSON.stringify(data) }}</p>
  </div>
</template>

<script>
/* eslint-disable */
export default {
  name: 'dummy-widget',
  props: ['meta', 'data'],
};
</script>
