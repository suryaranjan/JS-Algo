// Complete App.tsx preview

// src/App.tsx

import { Counter, CounterProvider } from "./context/CounterContext";
import {
  TodoManager,
  TodoProvider,
} from "./context/ReducerContext";
import {
  AppContextProvider,
  CountDisplay,
  IncrementButton,
  UserProfile,
} from "./context/SelectorContext";
import {
  ApplicationProviders,
  Dashboard,
} from "./context/MultipleContexts";
import { TodoQuery } from "./query/TodoQuery";
import { UsersRedux } from "./redux/UsersRedux";
import { AutoComplete } from "./autocomplete/AutoComplete";
import { InfiniteUsers } from "./infinite-scroll/InfiniteUsers";
import { AbortableSearch } from "./abort-controller/AbortableSearch";

export default function App() {
  return (
    <main style={{ maxWidth: 900, margin: "auto" }}>
      <h1>React Interview Examples</h1>

      <hr />
      <h2>Context without reducer</h2>
      <CounterProvider>
        <Counter />
      </CounterProvider>

      <hr />
      <h2>Context with reducer</h2>
      <TodoProvider>
        <TodoManager />
      </TodoProvider>

      <hr />
      <h2>Context selector</h2>
      <AppContextProvider>
        <CountDisplay />
        <IncrementButton />
        <UserProfile />
      </AppContextProvider>

      <hr />
      <h2>Multiple contexts</h2>
      <ApplicationProviders>
        <Dashboard />
      </ApplicationProviders>

      <hr />
      <h2>React Query</h2>
      <TodoQuery />

      <hr />
      <h2>Redux Toolkit</h2>
      <UsersRedux />

      <hr />
      <h2>Autocomplete</h2>
      <AutoComplete />

      <hr />
      <h2>Infinite scroll</h2>
      <InfiniteUsers />

      <hr />
      <h2>AbortController</h2>
      <AbortableSearch />
    </main>
  );
}


// main.tsx

// src/main.tsx

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import { store } from "./redux/store";
import { queryClient } from "./query/queryClient";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </Provider>
  </StrictMode>,
);


/*

Interview-ready architectural answer

If asked which technology you would choose:

Context: low-frequency global values such as theme, locale and authentication.
Context + reducer: moderate local/shared workflows with explicit state transitions.
Context selector: context-based state where consumers need selective subscriptions.
Redux Toolkit: complex client state, cross-feature event handling, debugging and middleware.
React Query: asynchronous server state, caching, retries, deduplication and invalidation.
WebSocket: server-pushed, low-latency updates such as chat, trading prices and live dashboards.
Autocomplete: debounce input, abort previous requests, prevent stale results and support keyboard accessibility.
Infinite scroll: cursor-based pagination plus IntersectionObserver; virtualization when the rendered list becomes large.
AbortController: cancellation during unmount, changing searches, navigation or timeouts.

The main fix here is that every topic now has an actual TypeScript code preview, loading and error handling, cleanup logic, cancellation, and the failure cases interviewers typically probe.
*/