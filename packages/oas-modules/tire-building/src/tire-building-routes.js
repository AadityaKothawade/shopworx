const routes = [
  {
    path: 'tire-building',
    component: () => import(/* webpackChunkName: "tire-building" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'tireBuilding',
        component: () => import(/* webpackChunkName: "tire-building" */ './views/TireBuilding.vue'),
      },
      {
        path: ':id',
        name: 'tirebuildingDetails',
        component: () => import(/* webpackChunkName: "tire-building" */ './views/TireBuildingDetails.vue'),
      },
    ],
  },
];

export default routes;
