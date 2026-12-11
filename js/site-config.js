/* Scotty at Camp — edit the numbers and dates here.
   The home, prayer, and support pages load this file.

   support.raised and support.goal are dollar amounts used only to figure
   the percentage. The pages show that percentage and never a dollar amount.
   support.lastUpdated is the “Updated …” badge on the Support page.

   prayer.lastUpdated should match the date in the Prayer heading.
   prayer.answeredCount and prayer.answeredHighlights drive the answered
   prayer card. Keep the highlights short.

   seasons lists each camp summer in order. Dates are calendar days at
   Grand View, America/Phoenix (UTC−7, no daylight saving).
     start     first day, Teen 1
     end       last day of camp
   Before start, the home page counts down. From start through end it says
   “Camp in session” and does not tick. After end it uses the next season
   in this list. If the next summer is not listed yet, it says
   “Next summer dates coming soon.”

   To add a summer, copy the block below the current one and fill in the
   name, dates, and labels. Also update the plain sentence
   “Teen 1 starts June 7, 2027.” in index.html. That sentence is what
   visitors see if the countdown script does not run.
*/
window.SITE_CONFIG = {
  support: {
    raised: 0,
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
      name: "Summer 2027",
      // Teen 1 opens the summer. The last day is the end of TGC Week 2.
      start: "2027-06-07",
      end: "2027-07-30",
      startLabel: "June 7, 2027",
      endLabel: "July 30, 2027",
      startName: "Teen 1"
    }
  ]
};
