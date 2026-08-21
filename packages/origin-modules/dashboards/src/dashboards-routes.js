const routes = [
  {
    path: 'dashboards',
    name: 'dashboards',
    component: () => import(/* webpackChunkName: "dashboards" */ './views/Dashboards.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
