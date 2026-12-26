import DocPage from "./DocPage";
import type { NativeRouteProps } from "./registry";

export default function Refund(props: NativeRouteProps) {
  return <DocPage {...props} showCtas={true} />;
}
