/*
This version uses useInfiniteQuery and IntersectionObserver.

TanStack Query infinite queries expose data.pages, fetchNextPage, hasNextPage, isFetchingNextPage, initialPageParam, and getNextPageParam. */

// src/infinite-scroll/InfiniteUsers.tsx

import { useEffect, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";

type User = {
  id: number;
  firstName: string;
  lastName: string;
};

type UsersPage = {
  users: User[];
  total: number;
  skip: number;
  limit: number;
};

const PAGE_SIZE = 20;

async function getUsersPage({
  pageParam,
  signal,
}: {
  pageParam: number;
  signal: AbortSignal;
}): Promise<UsersPage> {
  const response = await fetch(
    `https://dummyjson.com/users?limit=${PAGE_SIZE}&skip=${pageParam}`,
    { signal },
  );

  if (!response.ok) {
    throw new Error(`Unable to load page: ${response.status}`);
  }

  return response.json();
}

export function InfiniteUsers() {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const usersQuery = useInfiniteQuery({
    queryKey: ["users", "infinite"],
    queryFn: getUsersPage,
    initialPageParam: 0,

    getNextPageParam: (lastPage) => {
      const nextSkip = lastPage.skip + lastPage.limit;

      return nextSkip < lastPage.total
        ? nextSkip
        : undefined;
    },
  });

  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usersQuery;

  useEffect(() => {
    const element = sentinelRef.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          hasNextPage &&
          !isFetchingNextPage
        ) {
          fetchNextPage();
        }
      },
      {
        root: null,
        rootMargin: "300px",
        threshold: 0,
      },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  ]);

  if (usersQuery.isPending) {
    return <p>Loading users...</p>;
  }

  if (usersQuery.isError) {
    return (
      <section>
        <p>{usersQuery.error.message}</p>
        <button onClick={() => usersQuery.refetch()}>
          Retry
        </button>
      </section>
    );
  }

  const users = usersQuery.data.pages.flatMap(
    (page) => page.users,
  );

  return (
    <section>
      <h2>Users</h2>

      {users.map((user) => (
        <article key={user.id}>
          {user.firstName} {user.lastName}
        </article>
      ))}

      <div ref={sentinelRef} aria-hidden="true" />

      {isFetchingNextPage && <p>Loading more...</p>}

      {!hasNextPage && <p>You reached the end.</p>}
    </section>
  );
}

/*
The official infinite-scroll example similarly observes an element and calls fetchNextPage only when that element is visible and another page exists.

Failure scenarios
Guard against multiple simultaneous calls with !isFetchingNextPage.
Return undefined when no next page remains.
Use stable item IDs as React keys.
Show a retry state for failed requests.
Use rootMargin to prefetch before the user reaches the bottom.
For tens of thousands of rows, combine infinite loading with virtualization such as react-window or @tanstack/react-virtual. */
