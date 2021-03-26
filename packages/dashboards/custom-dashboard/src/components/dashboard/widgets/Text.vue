<template>
  <div style="background: red; border: 1px solid;">
    <p>{{ JSON.stringify(data) }}</p>
  </div>
</template>

<script>
/* eslint-disable */
export default {
  name: 'text-widget',
  props: ['data'],
};
</script>
