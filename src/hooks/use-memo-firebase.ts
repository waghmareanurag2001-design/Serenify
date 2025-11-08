"use client"
import React from "react";

export function useMemoFirebase<T>(factory: () => T, deps: React.DependencyList): T {
    // __memo is a flag to indicate that this has been properly memoized
    const val = React.useMemo(factory, deps) as T & {__memo?: boolean};
    if (val) {
      val.__memo = true;
    }
    return val;
}
