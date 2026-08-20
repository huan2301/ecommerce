import SignInPage from "../pages/auth/SignInPage";
import SignUpPage from "../pages/auth/SignUpPage";
import ForbiddenPage from "../pages/ForbiddenPage";
import NotFound from "../pages/NotFound";

import HomePage from "../pages/HomePage";
import ProductsPage from "../pages/products/ProductsPage";
import ProductDetailPage from "../pages/products/ProductDetailPage";
import CartPage from "../pages/CartPage";
import CheckoutPage from "../pages/CheckoutPage";
import OrdersPage from "../pages/orders/OrdersPage";
import OrderDetailPage from "../pages/orders/OrderDetailPage";
import ProfilePage from "../pages/ProfilePage";
import DashboardPage from "../pages/dashboard/index.tsx";

import DashboardProducts  from "../pages/dashboard/products";
import DashboardOrders    from "../pages/dashboard/orders";
import DashboardUsers     from "../pages/dashboard/users";
import DashboardCategories from "../pages/dashboard/categories";
import DashboardReviews   from "../pages/dashboard/reviews";
import DashboardAnalytics from "../pages/dashboard/analytics";

import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage";
import VerifyOtpPage      from "../pages/auth/VerifyOtpPage";
import ResetPasswordPage  from "../pages/auth/ResetPasswordPage";

import AboutPage        from "../pages/static/AboutPage";
import PolicyPage       from "../pages/static/PolicyPage";
import SizeGuidePage    from "../pages/static/SizeGuidePage";
import FaqPage          from "../pages/static/FaqPage";
import TermsPage        from "../pages/static/TermsPage";
import PrivacyPage      from "../pages/static/PrivacyPage";

export const publicRoutes = [
  { path: "/", component: HomePage },
  { path: "/products", component: ProductsPage },
  { path: "/products/:slug", component: ProductDetailPage },

  { path: "/about",          component: AboutPage          },
  { path: "/policy",         component: PolicyPage         },
  { path: "/size-guide",     component: SizeGuidePage      },
  { path: "/faq",            component: FaqPage            },
  { path: "/terms",          component: TermsPage          },
  { path: "/privacy",        component: PrivacyPage        },
];

export const authRoutes = [
  { path: "/signin", component: SignInPage },
  { path: "/signup", component: SignUpPage },
  { path: "/403", component: ForbiddenPage },

  { path: "/forgot-password",  component: ForgotPasswordPage  }, 
  { path: "/verify-otp",       component: VerifyOtpPage       },
  { path: "/reset-password",   component: ResetPasswordPage   },
];

export const privateRoutes = [
  { path: "/cart", component: CartPage },
  { path: "/checkout", component: CheckoutPage },
  { path: "/orders", component: OrdersPage },
  { path: "/orders/:id", component: OrderDetailPage },
  { path: "/profile", component: ProfilePage },
];

export const adminRoutes = [
  { path: "/dashboard",             component: DashboardPage       },
  { path: "/dashboard/products",    component: DashboardProducts   },
  { path: "/dashboard/orders",      component: DashboardOrders     },
  { path: "/dashboard/users",       component: DashboardUsers      },
  { path: "/dashboard/categories",  component: DashboardCategories },
  { path: "/dashboard/reviews",     component: DashboardReviews    },
  { path: "/dashboard/analytics",   component: DashboardAnalytics  },
];

export { NotFound };
