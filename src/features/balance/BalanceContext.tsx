import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";

import { votingService } from "../voting/services/voting.service";
import type { VoteToken } from "../voting/models/voting.model";

/**
 * Saldo suara = jumlah kode vote yang belum dipakai.
 * Beli paket 10 suara -> backend membuat 10 kode -> saldo +10.
 * Vote -> 1 kode ditandai terpakai -> saldo -1.
 */
interface BalanceValue {
  total: number;
  loading: boolean;
  balanceFor: (eventId: number) => number;
  tokensFor: (eventId: number) => VoteToken[];
  refresh: () => Promise<void>;
}

const BalanceContext = createContext<BalanceValue>({
  total: 0,
  loading: false,
  balanceFor: () => 0,
  tokensFor: () => [],
  refresh: async () => {},
});

export function BalanceProvider({ children }: { children: ReactNode }) {
  const isLoggedIn = !!localStorage.getItem("token");
  const [tokens, setTokens] = useState<VoteToken[]>([]);
  const [loading, setLoading] = useState(isLoggedIn);

  const refresh = useCallback(async () => {
    if (!localStorage.getItem("token")) {
      setTokens([]);
      setLoading(false);
      return;
    }

    try {
      const list = await votingService.getMyTokens();
      setTokens(list.filter((token) => !token.isUsed));
    } catch {
      setTokens([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  const value = useMemo<BalanceValue>(
    () => ({
      total: tokens.length,
      loading,
      balanceFor: (eventId) =>
        tokens.filter((token) => token.eventId === eventId).length,
      tokensFor: (eventId) =>
        tokens.filter((token) => token.eventId === eventId),
      refresh,
    }),
    [tokens, loading, refresh]
  );

  return (
    <BalanceContext.Provider value={value}>{children}</BalanceContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useBalance() {
  return useContext(BalanceContext);
}
