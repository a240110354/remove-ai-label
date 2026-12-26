import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import Home from "./Home";
import ContactPage from "./ContactPage";
import Cookies from "./Cookies";
import PricingPage from "./PricingPage";
import Privacy from "./Privacy";
import Refund from "./Refund";
import VideoGuide from "./VideoGuide";
import Terms from "./Terms";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": Home,
  "/contact/": ContactPage,
  "/cookies/": Cookies,
  "/pricing/": PricingPage,
  "/privacy/": Privacy,
  "/refund/": Refund,
  "/remove-ai-label-from-video/": VideoGuide,
  "/terms/": Terms,
};

