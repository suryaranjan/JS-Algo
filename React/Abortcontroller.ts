// src/abort-controller/AbortableSearch.tsx

import { useEffect, useState } from "react";

type Product = {
  id: number;
  title: string;
};

type ProductResponse = {
  products: Product[];
};

export function AbortableSearch() {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  useEffect(() => {
    const normalizedQuery = query.trim();

    if (!normalizedQuery) {
      setProducts([]);
      setStatus("idle");
      return;
    }

    const controller = new AbortController();

    async function search() {
      setStatus("loading");

      try {
        const response = await fetch(
          `https://dummyjson.com/products/search?q=${encodeURIComponent(
            normalizedQuery,
          )}`,
          {
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data: ProductResponse = await response.json();

        setProducts(data.products);
        setStatus("success");
      } catch (error) {
        if (
          error instanceof DOMException &&
          error.name === "AbortError"
        ) {
          console.log("Previous request cancelled");
          return;
        }

        console.error(error);
        setStatus("error");
      }
    }

    search();

    return () => {
      controller.abort();
    };
  }, [query]);

  return (
    <section>
      <input
        value={query}
        placeholder="Search products"
        onChange={(event) => setQuery(event.target.value)}
      />

      {status === "loading" && <p>Loading...</p>}
      {status === "error" && <p>Search failed.</p>}

      {products.map((product) => (
        <p key={product.id}>{product.title}</p>
      ))}
    </section>
  );
}


// abort after timeout

async function fetchWithTimeout(
  url: string,
  timeout = 5_000,
) {
  const controller = new AbortController();

  const timeoutId = window.setTimeout(() => {
    controller.abort("Request timed out");
  }, timeout);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }

    return await response.json();
  } finally {
    window.clearTimeout(timeoutId);
  }
}


// combine external cancellation and timeout
async function fetchUsers(signal: AbortSignal) {
  const timeoutSignal = AbortSignal.timeout(5_000);

  const combinedSignal = AbortSignal.any([
    signal,
    timeoutSignal,
  ]);

  const response = await fetch("/api/users", {
    signal: combinedSignal,
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}