/* SPDX-License-Identifier: AGPL-3.0-only */
"use strict";
// The address of a search outside the app, the same as in app/core/outside-search.js. Null when the place or the words are not accepted.
const PLACES={youtube:"https://www.youtube.com/results?search_query=",spotify:"https://open.spotify.com/search/"};
function searchAddress(place,text) {
  if (typeof place!=="string"||!Object.hasOwn(PLACES,place)||typeof text!=="string"||!text.trim()||text.length>80||/[\u0000-\u001f\u007f-\u009f]/.test(text)) return null;
  try {return PLACES[place]+encodeURIComponent(text);} catch (_) {return null;}
}
module.exports={PLACES,searchAddress};
