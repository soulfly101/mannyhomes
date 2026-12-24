import { useEffect } from "react";

const HOME_TITLE = "Altheo Homes | Apartments in and around Accra";

/** Names the browser tab for a page ("Our apartments | Altheo Homes"). Goes back to the home title on leaving. */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | Altheo Homes` : HOME_TITLE;
    return () => {
      document.title = HOME_TITLE;
    };
  }, [title]);
}
