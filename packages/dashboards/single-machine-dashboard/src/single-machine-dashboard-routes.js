const routes = [
  {
    path: 'single-machine-dashboard',
    component: () => import(/* webpackChunkName: "single-machine-dashboard" */ './views/Index.vue'),
    meta: {
      permissionRequired: false,
    },
    children: [
      {
        path: '',
        name: 'singleMachineDashboard',
        component: () => import(/* webpackChunkName: "single-machine-dashboard" */ './views/ShopfloorView.vue'),
      },
    ],
  },
];

export default routes;
