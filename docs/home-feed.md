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
- Right: new episodes, deal cards members shared, new members, quizzes, Shorts, live events.

David's posts on X are sorted the same way as news: his market takes lean left, posts that mention
the member's cities lean middle, and the rest of his life and fun lean right. They show once the
server sends `/api/v1/feed/x-posts`.

Every column also takes items from the others' pools, and when its favorites run out it falls back
to whatever is left, so no column is ever only one kind of thing.

The Your market and Rent in your city charts sit at the top of the middle column, not across the
whole feed. With two columns they top the second one; with one column, the top of the feed.

A full-width break (Fed watch) sits between the first and second sections. Screens 1200px and wider
show three columns. From 1024px to 1199px there are two: the right column's items are split between
them, one in every three slots, so both keep their lean, stay the same length and still get a light
item every few. Below 1024px all three take turns in one feed. When the Menu column is open, its 240px
comes off first, so the feed counts only the space it really has.

Code: `INFLUENCES` and `buildColumns` in `src/lib/home/feedChapters.js`. Stories are sorted into market
and fun news by `storyLean` from their topic and headline words.
