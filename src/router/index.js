// import { createRouter, createWebHistory } from 'vue-router'
// import { Auth } from 'aws-amplify'

// const routes = [
//     {
//       path: "/login",
//       name: "Login",
//       component: () => import("@/views/LoginPage.vue"),
//     },
//     {
//       path: "/",
//       name: "Home-Page",
//       component: () => import("@/views/HomePage.vue"),
//       meta: { requiresAuth: true }
//     },
//     {
//         path: "/upload",
//         name: "Upload-Report",
//         component: () => import("@/views/UploadReport.vue"),
//         meta: { requiresAuth: true }
//     },
//     {
//         path: "/view",
//         name: "View-Reports",
//         component: () => import("@/views/ViewReports.vue"),
//         meta: { requiresAuth: true }
//     }

// ]

// const router = createRouter({
//     history: createWebHistory(process.env.BASE_URL),
//     routes
// });

// // Navigation guard
// router.beforeEach(async (to, from, next) => {
//   const requiresAuth = to.matched.some(record => record.meta.requiresAuth);
//   const user = await Auth.currentAuthenticatedUser().catch(() => null);

//   if (requiresAuth && !user) {
//     next({ name: 'Login' });
//   } else {
//     next();
//   }
// });

// export default router;

import { createRouter, createWebHistory } from "vue-router";
import { getCurrentUser, fetchAuthSession, signOut } from "aws-amplify/auth";

const routes = [
  {
    path: "/login",
    name: "Login",
    component: () => import("@/views/LoginPage.vue"),
    meta: { hideNavbar: true },
  },

  {
    path: "/",
    name: "View-Reports",
    component: () => import("@/views/ViewReports.vue"),
    meta: { requiresAuth: true },
  },

  {
    path: "/upload",
    name: "Upload-Report",
    component: () => import("@/views/UploadReport.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/results/:id",
    name: "AssessmentResult",
    component: () => import("@/views/AssessmentResult.vue"),
    meta: { requiresAuth: true, hideNavbar: true },
    props: true,
  },
  {
    path: "/account/info",
    name: "Account-Info",
    component: () => import("@/views/AccountInfo.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/account/info/edit",
    name: "Account-Info-Edit",
    component: () => import("@/views/EditAccountInfo.vue"),
    meta: { requiresAuth: true },
  },
  {
    path: "/report/:id/standard-eeg",
    name: "StandardEEGReport",
    component: () => import("@/views/StandardEEGReport.vue"),
    meta: { requiresAuth: true, hideNavbar: true },
  },
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
});

async function isSessionValid() {
  try {
    const session = await fetchAuthSession();
    const accessToken = session.tokens?.accessToken;
    if (!accessToken) return false;

    // Fail closed if timestamp missing/invalid
    const loginTimestampRaw = localStorage.getItem("loginTimestamp");
    const loginTimestamp = Number(loginTimestampRaw);
    if (!loginTimestamp || Number.isNaN(loginTimestamp)) return false;

    const expTime = 12 * 60 * 60 * 1000; // 12 hours
    return Date.now() - loginTimestamp <= expTime;
  } catch {
    return false;
  }
}

// navigation guard
router.beforeEach(async (to, from, next) => {
  const requiresAuth = to.matched.some((r) => r.meta.requiresAuth);

  try {
    const user = await getCurrentUser();
    const sessionValid = await isSessionValid();

    if (requiresAuth && (!user || !sessionValid)) {
      await signOut();
      return next({ name: "Login" });
    }

    // If already logged in, send /login -> new homepage
    if (to.name === "Login" && user && sessionValid) {
      return next({ name: "View-Reports" });
    }

    return next();
  } catch {
    if (requiresAuth) {
      await signOut();
      return next({ name: "Login" });
    }
    return next();
  }
});

export default router;

// router.beforeEach(async (to, from, next) => {
//   const requiresAuth = to.matched.some((record) => record.meta.requiresAuth);
//   let user;

//   try {
//     user = await getCurrentUser();
//     console.log("User found in guard:", user);
//   } catch (error) {
//     console.log("Authentication failed:", error);
//     user = null;
//   }

//   if (requiresAuth && !user) {
//     // Redirect to login if route requires auth and user is not authenticated
//     next({ name: "Login" });
//   } else if (to.name === "Login" && user) {
//     // If user is already logged in and tries to access login page, redirect to home
//     next({ name: "Home-Page" });
//   } else {
//     next();
//   }
// });
