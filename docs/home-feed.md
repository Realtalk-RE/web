# Home feed columns

Decided by David, December 16, 2026.

The home feed has three columns. Each column has an influence, not a content type. Every column
carries news stories, forum posts, episodes, site cards and the rest, so a visitor can't tell what a
column is for or how it is programmed. Columns have no labels.

| Column | Influence                              | Its news leans toward                                                                                         |
| ------ | -------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Left   | The real estate market                 | Fed meetings, rates, laws and rules (Airbnb, evictions, taxes), economic reports, policy, lending, sales data |
| Middle | The site itself, ranked for the member | Stories about the member's cities, then market news                                                           |
| Right  | Fun and social                         | Fun real estate news: celebrity homes, unusual listings, big sales                                            |

What each influence pulls in more often:

- Left: Trending now, the Market update calendar, Behind the Shine, today's rates.
- Middle: trending forum posts, hot markets, New on RealTalk cards, member wins, tool cards, Did you
  know facts, property of the week, Deal of the Week, median rents. Forum posts from the member's
  cities, and the member's cities in Hot markets, come first.
- Right: new episodes, deal cards members shared, new members, quizzes, X posts, Shorts, live events.

Every column also takes items from the others' pools, and when its favorites run out it falls back
to whatever is left, so no column is ever only one kind of thing.

A full-width break (Fed watch) sits between the first and second sections. On laptops (two columns)
the middle and right columns merge; on narrower screens all three merge into one feed.

Code: `INFLUENCES` and `buildColumns` in `src/lib/home/feedChapters.js`. Stories are sorted into market
and fun news by `storyLean` from their topic and headline words.
