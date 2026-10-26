"use client";

import dynamic from "next/dynamic";
import SplashLoader from "@/components/SplashLoader";

const ClientApp = dynamic(() => import("@/App"), {
  ssr: false,
  loading: () => <SplashLoader />,
});

export default function ClientCatchAll() {
  return <ClientApp />;
}
