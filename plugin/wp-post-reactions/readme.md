# WP Post Reactions

WordPress plugin for the WP Front demo. Visitors react to a post; counts are stored in the plugin's own table and served through a custom REST route.

Status: table, repository, cache, REST route and the Gutenberg block are done.

## Features

- Own table `wp_wpfront_reactions` created with `dbDelta` on activation
- REST route `wpfront/v1/reactions/{post_id}`: `GET` counters, `POST` add or change a reaction, `DELETE` remove it. Input is validated, writes are rate limited
- Counters cached with transients and flushed on every change
- Gutenberg block "Post Reactions" (`block.json`, React editor component, server-side `render.php`)
- Gutenberg block "GitHub Repository": a card with live data from the GitHub API. The request runs on the server (`wp_remote_get`, 5 second timeout), the result is cached for an hour and failures for five minutes, and the editor preview uses an editors-only REST route. An optional `WPPR_GITHUB_TOKEN` constant in `wp-config.php` raises the API rate limit
- Gutenberg block "3D Watch": shows a Watch as a 3D model on a normal WordPress page. The block is rendered on the server (name, price, text, so it works without JavaScript), and a small front-end script starts the Three.js viewer only when the block is near the screen. The Three.js code is a separate chunk, so pages without the block never download it. The viewer uses the model file from the media library when the Watch has a full web address in its model field, or builds a watch from basic shapes in the chosen colors when it has not. Slow connections get the light model first. Pick a watch in the block, or leave it on "Newest watch"
- Block pattern "Watch showcase with 3D model" (category "Watch brand"): a ready page layout with a heading, text, the 3D Watch block and three feature columns. Add it from the pattern inserter of a new page
- "Watch" post type (`wpfront_watch`, REST route `/wp/v2/watches`) with price and case, dial and strap colors as registered post meta. The React app turns these values into a 3D watch. It is not public: no front-end pages, only the admin screen and REST. Optional fields `wppr_model_url`, `wppr_model_lite_url` (for slow connections) and `wppr_model_credit` point to .glb files from the media library for the 3D viewer. The plugin allows .glb uploads.

## Development

Requires PHP 7.4+, Composer and Node.js 22+.

```bash
composer install
composer lint        # WordPress coding standards (PHPCS)
composer lint:fix    # auto-fix what can be fixed

npm install
npm run build        # builds the block into build/ (not committed)
npm run start        # rebuild on change
npm run lint:js      # lint the block code
```

The blocks are registered only when `build/` exists, so run `npm run build` before activating the plugin.

The 3D Watch block bundles Three.js, so `npm install` must install the `three` package. The scene code in `src/watch-3d/three/` is a copy of the React app's `src/three/`, so that the plugin works on its own.

To try it in Local, symlink this folder into `wp-content/plugins` and activate the plugin in the admin.
