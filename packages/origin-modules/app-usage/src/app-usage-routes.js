const routes = [
  {
    path: '',
    name: 'customerAppUsage',
    component: () => import(/* webpackChunkName: "app-usage-overview" */ './views/UsageOverview.vue'),
  },
  {
    path: 'user/:id',
    name: 'usageUserDetail',
    component: () => import(/* webpackChunkName: "app-usage-user" */ './views/UsageUserDetail.vue'),
    props: true,
  },
];

export default routes;

