// src/query/queryClient.ts

import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});


// src/main.tsx

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./query/queryClient";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);


// src/query/TodoQuery.tsx

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

type Todo = {
  id: number;
  title: string;
  completed: boolean;
};

async function getTodos(signal: AbortSignal): Promise<Todo[]> {
  const response = await fetch(
    "https://jsonplaceholder.typicode.com/todos?_limit=5",
    { signal },
  );

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}

async function createTodo(title: string): Promise<Todo> {
  const response = await fetch(
    "https://jsonplaceholder.typicode.com/todos",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        completed: false,
        userId: 1,
      }),
    },
  );

  if (!response.ok) {
    throw new Error("Unable to create todo");
  }

  return response.json();
}

export function TodoQuery() {
  const queryClient = useQueryClient();

  const todosQuery = useQuery({
    queryKey: ["todos"],
    queryFn: ({ signal }) => getTodos(signal),
  });

  const createMutation = useMutation({
    mutationFn: createTodo,

    onMutate: async (title) => {
      await queryClient.cancelQueries({
        queryKey: ["todos"],
      });

      const previousTodos =
        queryClient.getQueryData<Todo[]>(["todos"]);

      const optimisticTodo: Todo = {
        id: Date.now(),
        title,
        completed: false,
      };

      queryClient.setQueryData<Todo[]>(
        ["todos"],
        (current = []) => [...current, optimisticTodo],
      );

      return { previousTodos };
    },

    onError: (_error, _title, context) => {
      queryClient.setQueryData(
        ["todos"],
        context?.previousTodos,
      );
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["todos"],
      });
    },
  });

  if (todosQuery.isPending) {
    return <p>Loading todos...</p>;
  }

  if (todosQuery.isError) {
    return <p>Error: {todosQuery.error.message}</p>;
  }

  return (
    <section>
      <button
        disabled={createMutation.isPending}
        onClick={() =>
          createMutation.mutate("Prepare React interview")
        }
      >
        {createMutation.isPending
          ? "Creating..."
          : "Create todo"}
      </button>

      {createMutation.isError && (
        <p>{createMutation.error.message}</p>
      )}

      <ul>
        {todosQuery.data.map((todo) => (
          <li key={todo.id}>{todo.title}</li>
        ))}
      </ul>
    </section>
  );
}
