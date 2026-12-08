"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import styles from "./PhoneFrame.module.css";

/** Shows the app in a phone-sized frame on larger screens. On phones it fills the screen as usual. */
export default function PhoneFrame({ children }) {
  const screenRef = useRef(null);
  const pathname = usePathname();

  // Inside the frame it is the screen, not the window, that scrolls
  useEffect(() => {
    screenRef.current.scrollTop = 0;
  }, [pathname]);

  return (
    <div className={styles.phone}>
      <div ref={screenRef} className={styles.screen}>
        {children}
      </div>
    </div>
  );
}
