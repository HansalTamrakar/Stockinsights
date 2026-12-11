import { useEffect, useState } from "react";

export default function useAnalytics(fetchAnalytics, requestKey) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchAnalytics(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ requestKey, data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ requestKey, failed: true });
      });

    return () => controller.abort();
  }, [fetchAnalytics, requestKey]);

  return result?.requestKey === requestKey ? result : null;
}
