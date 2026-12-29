# FunLB

A site for finding and organizing events. You can browse events, sign up for them, like them, follow organizers and message them, or create events of your own.

The front end is React (`fe/cap`), the backend is Spring Boot (`funlb`), and the data is in PostgreSQL.

**[Try the demo](https://mohammoudca.github.io/cap/)**. It opens signed in, with made-up events. Nothing you do there is saved or sent anywhere.

## Run it on your computer

You need Java 21, Maven, Node 22 and a PostgreSQL database. [Neon](https://neon.tech) has a free one.

1. In `funlb`, copy `.env.example` to `.env` and fill it in. The comments in the file say where each value comes from.
2. Start the backend:

   ```
   cd funlb
   mvn spring-boot:run
   ```

   It creates the tables by itself the first time.
3. In a second terminal, start the front end:

   ```
   cd fe/cap
   npm install
   npm run dev
   ```

4. Open http://localhost:5173.

Picture uploads need an imgBB key in `.env`. Everything else works without it.

## The demo

GitHub Pages can only host the front end, so the demo has no backend. `fe/cap/src/demo` answers the requests in the browser with sample data instead. `npm run build:demo` builds it, and every push to `main` publishes it.

## Keys and passwords

They go in `funlb/.env`, which git ignores. Never put them in `application.properties`, in the front end or in a commit. Anything in the front end can be read by whoever opens the site, which is why pictures go through the backend.

If one ever gets committed, change it where it came from. Deleting the line isn't enough, because it stays in the git history.

## Tests

`mvn test` in `funlb` checks who can see and change what. It writes test users to the database in `.env`, so point it at an empty one. GitHub runs the tests on every push, with a database of its own.
