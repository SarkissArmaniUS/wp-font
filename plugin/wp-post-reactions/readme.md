# WP Post Reactions

WordPress plugin for the WP Front demo. Visitors react to a post; counts are stored in the plugin's own table and served through a custom REST route.

Status: table, repository, cache, REST route and the Gutenberg block are done.

## Features

- Own table `wp_wpfront_reactions` created with `dbDelta` on activation
- REST route `wpfront/v1/reactions/{post_id}`: `GET` counters, `POST` add or change a reaction, `DELETE` remove it. Input is validated, writes are rate limited
- Counters cached with transients and flushed on every change
- Gutenberg block "Post Reactions" (`block.json`, React editor component, server-side `render.php`)
- Gutenberg block "GitHub Repository": a card with live data from the GitHub API. The request runs on the server (`wp_remote_get`, 5 second timeout), the result is cached for an hour and failures for five minutes, and the editor preview uses an editors-only REST route. An optional `WPPR_GITHUB_TOKEN` constant in `wp-config.php` raises the API rate limit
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

The block is registered only when `build/` exists, so run `npm run build` before activating the plugin.

To try it in Local, symlink this folder into `wp-content/plugins` and activate the plugin in the admin.
