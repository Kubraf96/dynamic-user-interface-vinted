"use client";

import Link from "next/link";
import { unlockStoryMusic } from "./story/musicSession";

/** The link into the story. Tapping it also lets the story's music start straight away. */
export default function StartStoryLink(props) {
  return <Link {...props} onClick={unlockStoryMusic} />;
}
