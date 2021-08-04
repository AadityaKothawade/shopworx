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
        name: 'tirebuildingdetails',
        component: () => import(/* webpackChunkName: "tire-building" */ './views/BuildingCycle.vue'),
      },
    ],
  },
];

export default routes;
