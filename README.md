# Jesus Brand

A responsive gospel music website using HTML, CSS and vanilla JavaScript on the public side, with PHP JSON handlers and a MySQL database. No frontend framework or separate API application is used. Public pages stay `.html`; PHP files process requests only.

## Requirements

- XAMPP with Apache, PHP 8.1+ and MySQL/MariaDB
- PHP PDO MySQL and Fileinfo extensions enabled
- A modern browser

## XAMPP setup

1. Install XAMPP and start **Apache** and **MySQL** from the XAMPP Control Panel.
2. Copy this project folder into `C:\xampp\htdocs\jesus-brand` (or keep the folder name `jesus-brand` when placing it in `htdocs`).
3. Open `http://localhost/phpmyadmin/`, choose **Import**, select this project's `database.sql`, and run it. It creates `jesus_brand` and sample records. Sample content is illustrative; replace event dates, links, contact details and product data before launch.
4. Edit `config/database.php` for the local MySQL host, database, user and password. XAMPP commonly uses `root` with a blank password locally. For hosting, create a least-privilege database user, set a strong password, and move this configuration file outside the public document root where possible.
5. Open `http://localhost/jesus-brand/`. Do not open `index.html` through `file://`; browsers block the PHP/fetch workflow in that mode.
6. Confirm JavaScript-to-PHP communication by visiting `http://localhost/jesus-brand/php/get_events.php` in a browser. It should return JSON. The homepage should show the sample upcoming event cards.
7. The image paths are either external demo images or paths below `uploads/`. To upload an image, sign in to the admin and use **Media & services → Upload image**; the uploader accepts valid JPG, PNG and WebP files up to 5 MB. Apache must be able to write to the relevant `uploads` subfolders. Uploaded files are saved as generated names.

## Admin account

There is deliberately no built-in default password. After importing the schema, create an administrator from a trusted local terminal in the project directory:

```bash
php php/create_admin.php admin@example.com "Jesus Brand Admin"
```

Choose a unique password with at least 12 characters. The CLI script hashes it with `password_hash()`. Delete `php/create_admin.php` after creating the first account. Then open `http://localhost/jesus-brand/admin/` and sign in. Admin pages redirect to sign-in unless the PHP session is authenticated. State-changing admin actions require the session CSRF token.

## Using the site

- **Events:** add or edit event details in Admin → Events. Unpublished items stay private. Public event pages split past and upcoming events by date.
- **Music and videos:** add releases or YouTube links in Admin → Music. Streaming URLs should point to official Jesus Brand pages.
- **Services and members:** add content in Admin → Media & services. The page includes the upload tool for event, gallery, product and music images.
- **Shop:** add products, then add one or more size/colour/SKU stock variants in Admin → Products. The public cart sends variant IDs and quantities; PHP recalculates prices and validates/decrements stock in a transaction. Checkout is an order enquiry only; there is no payment processing.
- **Bookings and contact:** entries are stored in MySQL and visible in the protected admin views.
- **Settings:** edit contact and social URLs in the `site_settings` table through phpMyAdmin for now.

## Deployment

1. Use PHP/MySQL hosting with HTTPS, PHP 8.1+, PDO MySQL and Fileinfo.
2. Create the database and a restricted database user; import `database.sql` using the host's database manager.
3. Upload the project under the web root. Keep `config/database.php` outside the public root if the host allows; otherwise deny direct web access to it and keep credentials out of source control.
4. Set strong database credentials and make only the upload subfolders writable by the web server. Do not grant write access to `php/`, `config/`, or HTML files.
5. Enable HTTPS and verify Apache permits `.htaccess` rules. Keep directory listing disabled. The upload rules block script extensions in uploads.
6. Run the CLI admin creation command on the server, then remove the bootstrap script. Review sample content, contact details and outbound social links.
7. Test JSON reads, booking/contact submissions, admin login and logout, image upload, product stock validation, and that unpublished items are not visible.

## Security notes

- SQL uses PDO prepared statements; server-side input checks supplement browser validation.
- Admin session cookies are HTTP-only and SameSite Strict; login regenerates the session ID. Mutations require authentication and a CSRF token.
- Uploads check size, MIME type and image data, then use random filenames. Execution is blocked in the upload tree.
- The public forms include a honeypot field and request validation. Add infrastructure rate limiting or CAPTCHA before exposing forms to heavy public traffic.
- No card data is collected and no payments are processed. Order amount and stock are recalculated from database records.
- Replace demo contact/social links, sample release/event details and Unsplash imagery with Jesus Brand-approved material before publishing.

## Project map

```text
index.html, about.html, services.html, music.html, events.html
book.html, contact.html, shop.html, product.html
style.css, script.js, database.sql, README.md
config/database.php
admin/                 private HTML admin interface and admin assets
js/                    page scripts and fetch helpers
php/                   JSON readers, form handlers and protected admin actions
uploads/events/        event artwork
uploads/gallery/       gallery images
uploads/products/      merchandise photos
uploads/music/         music artwork
```
