/*This includes:

Debouncing
Request cancellation
Loading state
Keyboard navigation
Escape handling
Empty-state handling
Accessible combobox attributes
Stale-request protection */

// src/autocomplete/AutoComplete.tsx

import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

type User = {
  id: number;
  firstName: string;
  lastName: string;
};

type SearchResponse = {
  users: User[];
};

export function AutoComplete() {
  const listboxId = useId();
  const requestIdRef = useRef(0);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<User[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const normalizedQuery = query.trim();

    if (normalizedQuery.length < 2) {
      setResults([]);
      setIsOpen(false);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const currentRequestId = ++requestIdRef.current;

    const timerId = window.setTimeout(async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `https://dummyjson.com/users/search?q=${encodeURIComponent(
            normalizedQuery,
          )}`,
          {
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error(`Search failed: ${response.status}`);
        }

        const data: SearchResponse = await response.json();

        if (currentRequestId !== requestIdRef.current) {
          return;
        }

        setResults(data.users);
        setActiveIndex(data.users.length ? 0 : -1);
        setIsOpen(true);
      } catch (error) {
        if (
          error instanceof DOMException &&
          error.name === "AbortError"
        ) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "Search failed",
        );
        setResults([]);
        setIsOpen(true);
      } finally {
        if (currentRequestId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    }, 350);

    return () => {
      window.clearTimeout(timerId);
      controller.abort();
    };
  }, [query]);

  function selectUser(user: User) {
    setQuery(`${user.firstName} ${user.lastName}`);
    setResults([]);
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLInputElement>,
  ) {
    if (!isOpen || results.length === 0) {
      if (event.key === "Escape") setIsOpen(false);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setActiveIndex((current) =>
        current >= results.length - 1
          ? 0
          : current + 1,
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setActiveIndex((current) =>
        current <= 0
          ? results.length - 1
          : current - 1,
      );
    }

    if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      selectUser(results[activeIndex]);
    }

    if (event.key === "Escape") {
      setIsOpen(false);
    }
  }

  return (
    <div>
      <label htmlFor="user-search">Search users</label>

      <input
        id="user-search"
        role="combobox"
        value={query}
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={
          activeIndex >= 0
            ? `${listboxId}-option-${activeIndex}`
            : undefined
        }
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => {
          if (results.length) setIsOpen(true);
        }}
      />

      {isLoading && <p>Searching...</p>}
      {error && <p role="alert">{error}</p>}

      {isOpen && !isLoading && (
        <ul id={listboxId} role="listbox">
          {results.length === 0 ? (
            <li>No users found</li>
          ) : (
            results.map((user, index) => (
              <li
                id={`${listboxId}-option-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                key={user.id}
                onMouseDown={(event) => {
                  event.preventDefault();
                  selectUser(user);
                }}
                style={{
                  background:
                    index === activeIndex
                      ? "#e5e7eb"
                      : "transparent",
                }}
              >
                {user.firstName} {user.lastName}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}