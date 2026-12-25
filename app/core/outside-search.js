/* SPDX-License-Identifier: AGPL-3.0-only */
/* Opens a search outside the app, on YouTube or Spotify. Only the words go from here: on Android and on the desktop
   the address is written by the app itself, and the page can not choose another one. */
const OUTSIDE_SEARCH={youtube:"https://www.youtube.com/results?search_query=",spotify:"https://open.spotify.com/search/"};
async function outsideSearch(place,text) {
  if (!Object.hasOwn(OUTSIDE_SEARCH,place)||typeof text!=="string"||!text.trim()||text.length>80) return false;
  try {
    if (window.LanceFiles) return window.LanceFiles.openSearch?.(place,text)===true;
    if (window.LanceDesktopSearch) return await window.LanceDesktopSearch.open(place,text)===true;
    window.open(OUTSIDE_SEARCH[place]+encodeURIComponent(text),"_blank","noopener,noreferrer"); // with noopener the answer is always null
    return true;
  } catch (_) {return false;}
}
