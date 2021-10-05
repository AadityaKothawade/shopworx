const routes = [
  {
    path: 'tread-rolling',
    component: () => import(/* webpackChunkName: "tread-rolling" */ './views/Index.vue'),
    meta: {
      permissionRequired: true,
    },
    children: [
      {
        path: '',
        name: 'treadRolling',
        component: () => import(/* webpackChunkName: "tread-rolling" */ './views/TreadRolling.vue'),
      },
      {
        path: 'inflation/:id',
        name: 'inflation',
        component: () => import(/* webpackChunkName: "tread-rolling" */ './views/Inflation.vue'),
      },
      {
        path: 'deflation/:id',
        name: 'deflation',
        component: () => import(/* webpackChunkName: "tread-rolling" */ './views/Deflation.vue'),
      },
    ],
  },
];

export default routes;
