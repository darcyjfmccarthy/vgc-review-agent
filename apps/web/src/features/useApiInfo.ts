import { useEffect, useState } from "react";

import { getApiBaseUrl } from "../lib/api";

type ApiState = {
  status: string;
};

export function useApiInfo(): ApiState {
  const [state, setState] = useState<ApiState>({ status: "checking..." });

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${getApiBaseUrl()}/health`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`);
        }
        return response.json() as Promise<{ status: string }>;
      })
      .then((data) => setState({ status: data.status }))
      .catch(() => setState({ status: "unavailable" }));

    return () => controller.abort();
  }, []);

  return state;
}
