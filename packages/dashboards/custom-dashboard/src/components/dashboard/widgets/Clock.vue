<template>
  <div style="background: blue; border: 1px solid;">
    <p>{{ JSON.stringify(data) }}</p>
  </div>
</template>

<script>
/* eslint-disable */
export default {
  name: 'clock-widget',
  props: ['data'],
};
</script>
