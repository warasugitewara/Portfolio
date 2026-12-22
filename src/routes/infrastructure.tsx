import { useLoaderData } from "react-router";
import type { LoaderFunctionArgs } from "react-router";
import { loadInfrastructure } from "../data.server";
import { InfrastructurePage } from "../pages/InfrastructurePage";
import { langFromPath } from "../utils/langPath";

export const loader = ({ url }: LoaderFunctionArgs) =>
  loadInfrastructure(langFromPath(url.pathname));

const InfrastructureRoute = () => <InfrastructurePage {...useLoaderData<typeof loader>()} />;

export default InfrastructureRoute;
