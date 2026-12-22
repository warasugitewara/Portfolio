import { useLoaderData } from "react-router";
import type { LoaderFunctionArgs } from "react-router";
import { loadHome } from "../data.server";
import { HomePage } from "../pages/HomePage";
import { langFromPath } from "../utils/langPath";

export const loader = ({ url }: LoaderFunctionArgs) => loadHome(langFromPath(url.pathname));

const HomeRoute = () => <HomePage {...useLoaderData<typeof loader>()} />;

export default HomeRoute;
