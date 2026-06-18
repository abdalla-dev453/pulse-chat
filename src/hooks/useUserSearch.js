import { useState, useEffect, useRef, useCallback } from "react";

export const useUserSearch = (searchTerm, activeTab, groupMembers = []) => {
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const loadMoreAbortController = useRef(null);

  // Filter helper to avoid showing users already in the group
  const filterResults = useCallback(
    (users) => {
      const memberIds = new Set(groupMembers.map((m) => m.id));
      return users.filter((u) => !memberIds.has(u.id));
    },
    [groupMembers],
  );

  // Handle initial search with debouncing
  useEffect(() => {
    if (activeTab !== "invite" || !searchTerm.trim()) {
      setSearchResults([]);
      setSearchError(null);
      setPage(1);
      setHasMore(true);
      return;
    }

    const controller = new AbortController();
    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);
      setPage(1);

      try {
        const response = await fetch(
          `/api/users/search?q=${encodeURIComponent(searchTerm)}&page=1`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error(
            "Search service unavailable. Please try again later.",
          );
        }

        const data = await response.json();
        setSearchResults(filterResults(data.results || []));
        setHasMore(data.hasMore);
      } catch (error) {
        if (error.name !== "AbortError") {
          setSearchError(error.message);
        }
      } finally {
        setIsSearching(false);
      }
    }, 500);

    return () => {
      clearTimeout(delayDebounceFn);
      controller.abort();
    };
  }, [searchTerm, activeTab, filterResults]);

  // Function to fetch the next page
  const loadMore = useCallback(async () => {
    if (isSearching || !hasMore || activeTab !== "invite") return;

    setIsSearching(true);
    if (loadMoreAbortController.current)
      loadMoreAbortController.current.abort();
    loadMoreAbortController.current = new AbortController();

    const nextPage = page + 1;

    try {
      const response = await fetch(
        `/api/users/search?q=${encodeURIComponent(searchTerm)}&page=${nextPage}`,
        { signal: loadMoreAbortController.current.signal },
      );

      if (!response.ok) throw new Error("Failed to load more users.");

      const data = await response.json();
      const filtered = filterResults(data.results || []);

      setSearchResults((prev) => [...prev, ...filtered]);
      setPage(nextPage);
      setHasMore(data.hasMore);
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Pagination error:", error);
      }
    } finally {
      setIsSearching(false);
    }
  }, [isSearching, hasMore, activeTab, page, searchTerm, filterResults]);

  return {
    searchResults,
    isSearching,
    searchError,
    hasMore,
    page,
    setPage,
    loadMore,
  };
};
