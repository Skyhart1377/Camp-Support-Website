/* Scotty at Camp — edit numbers and dates here, then refresh the page.
   This is the only file you need to touch for the support percentage,
   the "Updated …" badges, answered prayers, and the camp countdown.

   The site never shows a dollar amount of support received.
   It only shows the percentage: raised divided by goal.
*/
(function (root) {
  root.SITE_CONFIG = {
    /* raised: dollars received so far. goal: the dollar goal.
       Both are used only to compute the percentage.
       At 0% the wheel also says "Just getting started".
       lastUpdated: the badge on the Support page. */
    support: {
      raised: 0,
      goal: 15000,
      lastUpdated: "Dec 2026"
    },

    /* lastUpdated matches the date in the prayer-list heading.
       answeredCount is the number on the answered-prayers card.
       answeredHighlights are the short praise lines under that number.
       The truck payoff comes from the earlier prayer list; the
       December 11th, 2026 requests no longer include it. */
    prayer: {
      lastUpdated: "December 11th, 2026",
      answeredCount: 1,
      answeredHighlights: ["Truck paid off"]
    },

    /* Camp seasons, in any order. Dates are America/Phoenix local dates.
       Phoenix stays on UTC-7 and does not observe daylight saving.
       start: first day of Teen 1. end: last day of TGC Week 2.
       Before start, the home page counts down to Teen 1.
       From start through end, it says "Camp in session".
       After end, it counts down to the next season in this list.
       If no later season is listed, it says "Next summer dates coming soon".
       Add next summer as another object when Grand View publishes the dates.
       Keep startName as the session campers know, usually "Teen 1". */
    seasons: [
      {
        year: 2027,
        start: "2027-06-07",
        startLabel: "June 7, 2027",
        startName: "Teen 1",
        end: "2027-07-30",
        endLabel: "July 30, 2027",
        endName: "TGC Week 2"
      }
    ]
  };
})(typeof window !== "undefined" ? window : this);
