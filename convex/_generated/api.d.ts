/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import type * as auth from "../auth.js";
import type * as contact from "../contact.js";
import type * as dashboard from "../dashboard.js";
import type * as emails from "../emails.js";
import type * as http from "../http.js";
import type * as leases from "../leases.js";
import type * as maintenance from "../maintenance.js";
import type * as organizations from "../organizations.js";
import type * as payments from "../payments.js";
import type * as paystack from "../paystack.js";
import type * as properties from "../properties.js";
import type * as router from "../router.js";
import type * as subscriptions from "../subscriptions.js";
import type * as tenants from "../tenants.js";
import type * as units from "../units.js";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  contact: typeof contact;
  dashboard: typeof dashboard;
  emails: typeof emails;
  http: typeof http;
  leases: typeof leases;
  maintenance: typeof maintenance;
  organizations: typeof organizations;
  payments: typeof payments;
  paystack: typeof paystack;
  properties: typeof properties;
  router: typeof router;
  subscriptions: typeof subscriptions;
  tenants: typeof tenants;
  units: typeof units;
}>;
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;
