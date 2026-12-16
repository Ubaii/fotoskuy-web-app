"use client";

import type { ReactNode } from "react";
import { localizeTree } from "../data/localization";
import { usePreferences } from "../hooks/usePreferences";

function LocalizedContent({ children }: { children: ReactNode }) {
  const { language } = usePreferences();
  return <>{localizeTree(children, language)}</>;
}

export default LocalizedContent;
