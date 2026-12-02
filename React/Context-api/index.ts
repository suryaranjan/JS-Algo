// src/context/CounterContext.tsx

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type CounterContextValue = {
  count: number;
  increment: () => void;
  decrement: () => void;
  reset: () => void;
};

const CounterContext = createContext<CounterContextValue | null>(null);

export function CounterProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(0);

  const increment = useCallback(() => {
    setCount((current) => current + 1);
  }, []);

  const decrement = useCallback(() => {
    setCount((current) => current - 1);
  }, []);

  const reset = useCallback(() => {
    setCount(0);
  }, []);

  const value = useMemo(
    () => ({
      count,
      increment,
      decrement,
      reset,
    }),
    [count, increment, decrement, reset],
  );

  return (
    <CounterContext.Provider value={value}>
      {children}
    </CounterContext.Provider>
  );
}

export function useCounter() {
  const context = useContext(CounterContext);

  if (!context) {
    throw new Error("useCounter must be used inside CounterProvider");
  }

  return context;
}

export function Counter() {
  const { count, increment, decrement, reset } = useCounter();

  return (
    <section>
      <h2>Count: {count}</h2>

      <button onClick={increment}>Increment</button>
      <button onClick={decrement}>Decrement</button>
      <button onClick={reset}>Reset</button>
    </section>
  );
}
