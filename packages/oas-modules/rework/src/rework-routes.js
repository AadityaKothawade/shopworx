const routes = [
  {
    path: 'rework',
    name: 'rework',
    component: () => import(/* webpackChunkName: "quality" */ './views/Quality.vue'),
    meta: {
      permissionRequired: true,
    },
  },
  {
    path: 'scrap',
    name: 'scrap',
    component: () => import(/* webpackChunkName: "quality" */ './views/Quality.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
