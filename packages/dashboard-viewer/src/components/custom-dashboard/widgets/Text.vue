<template>
  <div>
    <h1 :style="`font-size: calc(${scale} * 1rem);`">
      {{ data.title }}
    </h1>
    <div :style="`font-size: calc(${scale} * 1.5rem);`">
      {{ data.config.message }}
    </div>
  </div>
</template>

<script>
/* eslint-disable */
export default {
  name: 'text-widget',
  props: ['data', 'scale'],
};
</script>
