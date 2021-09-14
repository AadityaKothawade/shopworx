const routes = [
  {
    path: 'rework',
    name: 'rework',
    component: () => import(/* webpackChunkName: "rework" */ './views/Quality.vue'),
    meta: {
      permissionRequired: true,
    },
  },
  {
    path: 'scrap',
    name: 'scrap',
    component: () => import(/* webpackChunkName: "scrap" */ './views/Quality.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
