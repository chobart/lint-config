import { useEffect } from "react";

export function Ticker({ tick }: { tick: () => void }) {
  useEffect(() => {
    tick();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- celowo raz
  }, []);
  return null;
}
