import { Outlet, useLoaderData } from "react-router";
import type { LoaderFunctionArgs } from "react-router";
import { Layout } from "../components/Layout";
import { loadSite } from "../data.server";
import { langFromPath } from "../utils/langPath";

export const loader = ({ url }: LoaderFunctionArgs) => loadSite(langFromPath(url.pathname));

const SiteRoute = () => (
  <Layout {...useLoaderData<typeof loader>()}>
    <Outlet />
  </Layout>
);

export default SiteRoute;
