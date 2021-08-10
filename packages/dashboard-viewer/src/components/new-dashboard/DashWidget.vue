<template>
  <component
    :is="component"
    :data="widget"
    :scale="scale"
    class="dash-widget"
    :preview="true"
    :class="theme.isDark ? 'background-dark' : 'background-light'"
  />
</template>

<script>
export default {
  name: 'dash-widget',
  props: ['widget', 'scale', 'theme'],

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

<style lang="scss">
.dash-widget {
  width: 100%;
  height: 100%;
  padding: 10px;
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
