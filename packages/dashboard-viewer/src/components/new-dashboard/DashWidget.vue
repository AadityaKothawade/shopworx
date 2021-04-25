<template>
  <component :is="component" :data="widget" :scale="scale" />
</template>

<script>
export default {
  name: 'dash-widget',
  props: ['widget', 'scale'],

  computed: {
    component() {
      const string = this.widget.type.value.replace('-widget', '');
      const widgetName = string[0].toUpperCase() + string.slice(1);

      // eslint-disable-next-line
      return () => import('@/components/new-dashboard/widgets/' + widgetName + '.vue');
    },
  },
};
</script>
