# Movie Night Tiebreaker

A pass-the-phone ballot for 2–8 people. Build a shortlist, give each person one ballot, and copy a link with the winning title. No account or backend. Results are not synced across devices; a winner link contains only the chosen title. There is also a separate shortlist link that loads candidate titles on another device before voting starts. Neither link contains votes.

[Open the tool](https://vassals.github.io/movie-night-tiebreaker/) · [Anime First Episode](https://vassals.github.io/anime-first-episode/) · [Watchlist by Mood](https://vassals.github.io/watchlist-by-mood/) · [Addictin](https://addictin.online/)

Fewest objections wins. Among tied titles, the one with most enthusiastic votes wins. An exact tie is randomized; a unanimous rejection of every title produces no winner.

Run `node --test`. For a local preview, run `python3 -m http.server 8000` and open `http://localhost:8000/`.
