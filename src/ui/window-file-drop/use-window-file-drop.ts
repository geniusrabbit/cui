"use client";

import { useContext, useEffect, useRef, type RefObject } from "react";
import { WindowFileDropContext } from "./window-file-drop-provider";

type UseWindowFileDropOptions = {
  elementRef: RefObject<HTMLElement | null>;
  enabled: boolean;
  onFiles: (files: File[]) => void;
};

export function useWindowFileDrop({
  elementRef,
  enabled,
  onFiles,
}: UseWindowFileDropOptions) {
  const registry = useContext(WindowFileDropContext);
  const enabledRef = useRef(enabled);
  const onFilesRef = useRef(onFiles);

  useEffect(() => {
    enabledRef.current = enabled;
    onFilesRef.current = onFiles;
  }, [enabled, onFiles]);

  useEffect(() => {
    if (!registry) return;
    return registry.register({ elementRef, enabledRef, onFilesRef });
  }, [registry, elementRef]);
}
