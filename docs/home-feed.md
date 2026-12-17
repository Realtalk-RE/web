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

The Your market chart sits at the top of the middle column, not across the whole feed. With two
columns it tops the second one; with one column, the top of the feed.

Side by side, each column scrolls on its own and loads more as it nears its end. The Scroll together
picker in the filter row links any two columns, or all three, so they move by the same amount; the
choice is remembered on the device. With one column the page scrolls as usual. Tool cards and New on RealTalk cards are one-line
rows so they never outweigh the news. Screens 1200px and wider
show three columns. From 1024px to 1199px there are two: the right column's items are split between
them, one in every three slots, so both keep their lean, stay the same length and still get a light
item every few. Below 1024px all three take turns in one feed. When the Menu column is open, its 240px
comes off first, so the feed counts only the space it really has.

## Banners

Any card can become a banner across one, two or three feeds. List it in `FEED_BANNERS` in
`src/lib/home/feedBanners.js` with its `kind`, the feed it starts on (`start`, 0 is the left) and how
many feeds it covers (`span`), how far down it sits (`after`: roughly how many items come first, 0
for the top), and add its card to `bannerItems` in `FeedPage.svelte`. The look comes
from the `FeedBanner` component, which fits whatever width it gets.

A banner at the top sits on the feeds it covers and scrolls away with the page; feeds beside it start at
the same height and stay in view.

A banner partway down can only cross feeds that move together, so the feeds it crosses share one
scroll while the others keep their own. Each feed above it is cut where the heights are closest, and
its items stretch a little so the feeds meet the banner evenly. Any other banner that touches those
feeds joins them and takes their width.

Banners that don't overlap share the row. On a smaller screen a
banner shrinks to the feeds there are, and with one feed it goes back to being an item in the feed.
Fed Watch is the first banner, across all three feeds.

The Fed Watch card shows the Fed rate from `LAST_DECISION` in `src/lib/news/fed.js`. Update it by hand
after each Fed decision; until then the card hides the rate and keeps the countdown.

Scroll linking lives in `src/lib/home/feedLink.js`.

Code: `INFLUENCES` and `buildColumns` in `src/lib/home/feedChapters.js`. Stories are sorted into market
and fun news by `storyLean` from their topic and headline words.

`balanceEnds` moves items from the end of the tallest column to the shortest, using rough heights, so
the columns finish near each other.
