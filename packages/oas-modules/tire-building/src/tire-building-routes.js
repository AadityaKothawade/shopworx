const routes = [
  {
    path: 'tire-building',
    name: 'tireBuilding',
    component: () => import(/* webpackChunkName: "tire-building" */ './views/TireBuilding.vue'),
    meta: {
      permissionRequired: true,
    },
  },
];

export default routes;
