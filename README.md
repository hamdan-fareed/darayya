# Darayya

A day planner built around the Islamic day: it starts at Maghrib, uses Hijri dates, and splits each day by the five prayers.

Use it at https://hamdan-fareed.github.io/darayya/

It runs in the browser with no build step, and every upload to `main` is published automatically. To open it on your own computer:

```
python3 -m http.server 4173 --bind 127.0.0.1
```

Then go to http://localhost:4173. Tasks are saved only in the browser you use.
