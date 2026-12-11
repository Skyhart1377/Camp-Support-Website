/* Scotty at Camp — edit the numbers and dates in this file.
   The home, prayer, and support pages load it.

   ============================================================
   SUPPORT PERCENTAGE — edit these two numbers anytime
   ============================================================
   In the support block below, change only:
     raised    dollars already given
     goal      fundraising goal, in dollars
   The site divides raised by goal and shows that percentage.
   A dollar amount never appears on a page or in a screen-reader
   label. At 0% the caption reads "Just getting started."
   Example: raised 3000 and goal 15000 shows 20%.
   support.lastUpdated is the "Updated …" badge on the Support page.
   ============================================================

   prayer.lastUpdated is the "Updated …" badge on the Prayer page.
   prayer.answeredCount is the number in "Prayers answered (N)"
   and in the Past Updates header. Keep it equal to the answered
   entries on prayer/index.html. answeredHighlights is the short
   list of what God has done (the truck payoff is the first).

   seasons is the camp-summer list, in order. The home countdown
   shows each season's name (currently "Summer Camp 2027").
   Dates are calendar days at Grand View, America/Phoenix
   (UTC−7, no daylight saving).
     start     first day, Teen 1
     end       last day of camp
   Before start, the home page counts down. From start through end
   it says "Camp in session" and does not tick. After end it uses
   the next season in this list.

   2028 rollover: when Summer Camp 2027 ends on July 30, 2027,
   copy the 2027 block and paste a new one under it. Set name to
   "Summer Camp 2028" and fill in that summer's real start, end,
   startLabel, endLabel, and startName. Leave the 2027 block in
   place. Until the 2028 block is in this list, the page says
   "Next summer dates coming soon." Also update the plain sentence
   "Teen 1 starts June 7, 2027." in index.html when the next opening
   day is known. That sentence is what visitors see if the countdown
   script does not run.
*/
window.SITE_CONFIG = {
  support: {
    raised: 5435,
    goal: 15000,
    lastUpdated: "Dec 2026"
  },
  prayer: {
    lastUpdated: "December 11th, 2026",
    answeredCount: 1,
    answeredHighlights: ["Truck paid off"]
  },
  seasons: [
    {
      name: "Summer Camp 2027",
      // Teen 1 opens the summer. The last day is the end of TGC Week 2.
      // After this season, add a "Summer Camp 2028" block under this one.
      start: "2027-06-07",
      end: "2027-07-30",
      startLabel: "June 7, 2027",
      endLabel: "July 30, 2027",
      startName: "Teen 1"
    }
  ]
};
