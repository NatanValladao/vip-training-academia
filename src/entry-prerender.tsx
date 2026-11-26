import { renderToString } from "react-dom/server";
import { App } from "./App";

export {
  buildLlmsTxt,
  buildRobotsTxt,
  buildSitemapXml,
  buildStructuredDataGraph,
  resolveSiteUrl,
} from "./lib/seo";

export function renderAppHtml(): string {
  return renderToString(<App />);
}
