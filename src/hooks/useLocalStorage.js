import { useCallback, useState } from "react";

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    if (typeof window === "undefined") {
      return initialValue;
    }

    try {
      const storedValue = window.localStorage.getItem(key);
      return storedValue ? JSON.parse(storedValue) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const updateValue = useCallback(
    (nextValue) => {
      setValue(nextValue);

      if (typeof window === "undefined") {
        return;
      }

      window.localStorage.setItem(key, JSON.stringify(nextValue));
    },
    [key],
  );

  return [value, updateValue];
}

export default useLocalStorage;
