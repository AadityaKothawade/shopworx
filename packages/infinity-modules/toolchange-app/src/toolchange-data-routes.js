const routes = [
  {
    path: 'tool-change',
    name: 'toolChange',
    component: () => import(/* webpackChunkName: "toolchange" */ './views/ToolChange.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];
export default routes;
