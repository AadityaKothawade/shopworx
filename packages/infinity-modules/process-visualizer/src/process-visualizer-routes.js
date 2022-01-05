const routes = [
  {
    path: 'processdata',
    name: 'processdata',
    component: () => import(/* webpackChunkName: "process-visualizer" */ './views/ProcessVisualizer.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];
export default routes;
