const routes = [
  {
    path: 'kIndia-ems-dashboard',
    component: () => import(/* webpackChunkName: "kIndia-ems-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: false,
    },
    children: [
      {
        path: '',
        name: 'emsDashboard',
        component: () => import(/* webpackChunkName: "kIndia-ems-dashboard" */ './views/KIndiaemsDashboard.vue'),
      },
    ],
  },
];

export default routes;
