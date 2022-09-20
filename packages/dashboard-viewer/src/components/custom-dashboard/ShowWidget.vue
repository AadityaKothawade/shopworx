<template>
  <component
    :is="component"
    :data="widget"
    :scale="scale"
    class="show-widget"
    :style="`padding: calc(${scale} * 0.56rem);`"
    :class="theme.isDark ? 'background-dark' : 'background-light'"
  />
</template>

<script>
export default {
  name: 'show-widget',
  props: ['widget', 'scale', 'theme'],
  inject: ['theme'],

  computed: {
    component() {
      const widgetName = this.widget.type.value;
      // eslint-disable-next-line
      return () => import('@/components/custom-dashboard/widgets/' + widgetName + '.vue');
    },
  },
};
</script>

<style lang="scss">
.show-widget {
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: .5rem;
  box-shadow:
    0px 3px 1px -2px rgb(0 0 0 / 20%),
    0px 2px 2px 0px rgb(0 0 0 / 14%),
    0px 1px 5px 0px rgb(0 0 0 / 12%);
  span {
    font-size: 1.5vw;
  }
}
.background-dark {
  background: #1E1E1E;
}
.background-light {
  background: #FFFFFF;
}
</style>
