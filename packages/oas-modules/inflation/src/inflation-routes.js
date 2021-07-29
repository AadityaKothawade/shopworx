const routes = [
  {
    path: 'inflation',
    name: 'inflation',
    component: () => import(/* webpackChunkName: "inflation" */ './views/Inflation.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
