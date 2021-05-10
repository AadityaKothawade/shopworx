const routes = [
  {
    path: '*',
    redirect: '/',
  },
  {
    path: '/',
    component: () => import(/* webpackChunkName: "home" */ '@/views/Home.vue'),
    children: [
      {
        path: '',
        name: 'home',
        component: () => import(/* webpackChunkName: "home" */ '@/components/DashboardList.vue'),
      },
      {
        path: 'tv',
        name: 'tv',
        component: () => import(/* webpackChunkName: "home" */ '@/components/TvList.vue'),
      },
    ],
  },
  {
    path: '/custom/create',
    name: 'newDashboard',
    component: () => import(/* webpackChunkName: "new-dashboard" */ '@/components/NewDashboard.vue'),
  },
  {
    path: '/custom/:id',
    name: 'customDashboard',
    component: () => import(/* webpackChunkName: "custom-dashboard" */ '@/views/CustomDashboard.vue'),
  },
  {
    path: '/custom/:id/edit',
    name: 'editDashboard',
    component: () => import(/* webpackChunkName: "edit-dashboard" */ '@/views/EditDashboard.vue'),
  },
  {
    path: '/d',
    name: 'dashboard',
    component: () => import(/* webpackChunkName: "dashboard" */ '@/views/Dashboard.vue'),
  },
  {
    path: '/cast',
    name: 'cast',
    component: () => import(/* webpackChunkName: "cast" */ '@/views/Cast.vue'),
  },
  {
    path: '/login-required',
    name: 'login',
    component: () => import(/* webpackChunkName: "login-required" */ '@/views/LoginRequired.vue'),
    meta: {
      public: true,
      onlyWhenLoggedOut: true,
    },
  },
  {
    path: '/onboarding-required',
    name: 'onboarding',
    component: () => import(/* webpackChunkName: "onboarding-required" */ '@/views/OnboardingRequired.vue'),
    meta: {
      public: true,
      onlyWhenLoggedOut: true,
    },
  },
];

export default routes;
