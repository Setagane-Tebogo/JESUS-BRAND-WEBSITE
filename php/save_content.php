<?php
declare(strict_types=1);
require_once __DIR__ . "/auth.php";
require_admin();
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    json_response(["error" => "Method not allowed."], 405);
}
require_csrf();
$d = json_decode((string) file_get_contents("php://input"), true) ?? $_POST;
$type = (string) ($d["type"] ?? "");
$id = (int) ($d["id"] ?? 0);
$published = !empty($d["is_published"]) ? 1 : 0;
try {
    $pdo = db();
    switch ($type) {
        case "service":
            $title = trim((string) ($d["title"] ?? ""));
            $slug = trim((string) ($d["slug"] ?? ""));
            $desc = trim((string) ($d["description"] ?? ""));
            if (
                strlen($title) < 2 ||
                strlen($title) > 160 ||
                !preg_match('/^[a-z0-9-]{2,180}$/', $slug) ||
                strlen($desc) > 5000
            ) {
                json_response(["error" => "Check service fields."], 422);
            }
            $q = $pdo->prepare(
                $id
                    ? "UPDATE services SET title=?,slug=?,description=?,image_path=?,is_published=? WHERE id=?"
                    : "INSERT INTO services(title,slug,description,image_path,is_published) VALUES(?,?,?,?,?)",
            );
            $a = [$title, $slug, $desc, $d["image_path"] ?? null, $published];
            if ($id) {
                $a[] = $id;
            }
            $q->execute($a);
            break;
        case "member":
            $name = trim((string) ($d["name"] ?? ""));
            $role = trim((string) ($d["role"] ?? ""));
            $bio = trim((string) ($d["bio"] ?? ""));
            if (
                strlen($name) < 2 ||
                strlen($name) > 120 ||
                strlen($role) < 2 ||
                strlen($role) > 120 ||
                strlen($bio) > 5000
            ) {
                json_response(["error" => "Check member fields."], 422);
            }
            $q = $pdo->prepare(
                $id
                    ? "UPDATE group_members SET name=?,role=?,bio=?,image_path=?,is_published=? WHERE id=?"
                    : "INSERT INTO group_members(name,role,bio,image_path,is_published) VALUES(?,?,?,?,?)",
            );
            $a = [$name, $role, $bio, $d["image_path"] ?? null, $published];
            if ($id) {
                $a[] = $id;
            }
            $q->execute($a);
            break;
        case "music":
            $title = trim((string) ($d["title"] ?? ""));
            $kind = (string) ($d["release_type"] ?? "single");
            $date = trim((string) ($d["release_date"] ?? ""));
            if (
                strlen($title) < 2 ||
                strlen($title) > 180 ||
                !in_array($kind, ["single", "album", "ep"], true) ||
                ($date !== "" && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date))
            ) {
                json_response(["error" => "Check release fields."], 422);
            }
            $fields = [
                $title,
                $kind,
                $d["description"] ?? null,
                $d["cover_image"] ?? null,
                $date ?: null,
                $d["spotify_url"] ?? null,
                $d["apple_music_url"] ?? null,
                $d["youtube_url"] ?? null,
                $published,
            ];
            $sql = $id
                ? "UPDATE music_releases SET title=?,release_type=?,description=?,cover_image=?,release_date=?,spotify_url=?,apple_music_url=?,youtube_url=?,is_published=? WHERE id=?"
                : "INSERT INTO music_releases(title,release_type,description,cover_image,release_date,spotify_url,apple_music_url,youtube_url,is_published) VALUES(?,?,?,?,?,?,?,?,?)";
            if ($id) {
                $fields[] = $id;
            }
            $q = $pdo->prepare($sql);
            $q->execute($fields);
            break;
        case "video":
            $title = trim((string) ($d["title"] ?? ""));
            $url = trim((string) ($d["video_url"] ?? ""));
            if (
                strlen($title) < 2 ||
                strlen($title) > 180 ||
                !filter_var($url, FILTER_VALIDATE_URL) ||
                !preg_match(
                    "~^https://(www\.)?(youtube\.com|youtu\.be)/~i",
                    $url,
                )
            ) {
                json_response(
                    ["error" => "Enter a valid YouTube video URL and title."],
                    422,
                );
            }
            $q = $pdo->prepare(
                $id
                    ? "UPDATE videos SET title=?,description=?,video_url=?,thumbnail_path=?,is_published=? WHERE id=?"
                    : "INSERT INTO videos(title,description,video_url,thumbnail_path,is_published) VALUES(?,?,?,?,?)",
            );
            $a = [
                $title,
                $d["description"] ?? null,
                $url,
                $d["thumbnail_path"] ?? null,
                $published,
            ];
            if ($id) {
                $a[] = $id;
            }
            $q->execute($a);
            break;
        case "product":
            $name = trim((string) ($d["name"] ?? ""));
            $slug = trim((string) ($d["slug"] ?? ""));
            $price = filter_var($d["price"] ?? null, FILTER_VALIDATE_FLOAT);
            $desc = trim((string) ($d["description"] ?? ""));
            if (
                strlen($name) < 2 ||
                strlen($name) > 180 ||
                !preg_match('/^[a-z0-9-]{2,200}$/', $slug) ||
                $price === false ||
                $price < 0 ||
                strlen($desc) > 5000
            ) {
                json_response(["error" => "Check product fields."], 422);
            }
            $q = $pdo->prepare(
                $id
                    ? "UPDATE products SET name=?,slug=?,description=?,price=?,image_path=?,is_published=? WHERE id=?"
                    : "INSERT INTO products(name,slug,description,price,image_path,is_published) VALUES(?,?,?,?,?,?)",
            );
            $a = [
                $name,
                $slug,
                $desc,
                $price,
                $d["image_path"] ?? null,
                $published,
            ];
            if ($id) {
                $a[] = $id;
            }
            $q->execute($a);
            break;
        case "video":
            $title = trim((string) ($d["title"] ?? ""));
            $url = trim((string) ($d["video_url"] ?? ""));
            if (
                strlen($title) < 2 ||
                strlen($title) > 180 ||
                !filter_var($url, FILTER_VALIDATE_URL) ||
                !preg_match(
                    "~^https://(www\.)?(youtube\.com|youtu\.be)/~i",
                    $url,
                )
            ) {
                json_response(
                    ["error" => "Enter a valid YouTube video URL and title."],
                    422,
                );
            }
            $q = $pdo->prepare(
                $id
                    ? "UPDATE videos SET title=?,description=?,video_url=?,thumbnail_path=?,is_published=? WHERE id=?"
                    : "INSERT INTO videos(title,description,video_url,thumbnail_path,is_published) VALUES(?,?,?,?,?)",
            );
            $a = [
                $title,
                $d["description"] ?? null,
                $url,
                $d["cover_image"] ?? null,
                $published,
            ];
            if ($id) {
                $a[] = $id;
            }
            $q->execute($a);
            break;
        case "product":
            $name = trim((string) ($d["name"] ?? ""));
            $slug = trim((string) ($d["slug"] ?? ""));
            $price = filter_var($d["price"] ?? null, FILTER_VALIDATE_FLOAT);
            $desc = trim((string) ($d["description"] ?? ""));
            if (
                strlen($name) < 2 ||
                strlen($name) > 180 ||
                !preg_match('/^[a-z0-9-]{2,200}$/', $slug) ||
                $price === false ||
                $price < 0 ||
                strlen($desc) > 5000
            ) {
                json_response(["error" => "Check product fields."], 422);
            }
            $q = $pdo->prepare(
                $id
                    ? "UPDATE products SET name=?,slug=?,description=?,price=?,image_path=?,is_published=? WHERE id=?"
                    : "INSERT INTO products(name,slug,description,price,image_path,is_published) VALUES(?,?,?,?,?,?)",
            );
            $a = [
                $name,
                $slug,
                $desc,
                $price,
                $d["image_path"] ?? null,
                $published,
            ];
            if ($id) {
                $a[] = $id;
            }
            $q->execute($a);
            break;
        case "video":
            $title = trim((string) ($d["title"] ?? ""));
            $url = trim((string) ($d["video_url"] ?? ""));
            if (
                strlen($title) < 2 ||
                strlen($title) > 180 ||
                !filter_var($url, FILTER_VALIDATE_URL) ||
                !preg_match(
                    "~^https://(www\.)?(youtube\.com|youtu\.be)/~i",
                    $url,
                )
            ) {
                json_response(
                    ["error" => "Enter a valid YouTube video URL and title."],
                    422,
                );
            }
            $q = $pdo->prepare(
                $id
                    ? "UPDATE videos SET title=?,description=?,video_url=?,thumbnail_path=?,is_published=? WHERE id=?"
                    : "INSERT INTO videos(title,description,video_url,thumbnail_path,is_published) VALUES(?,?,?,?,?)",
            );
            $a = [
                $title,
                $d["description"] ?? null,
                $url,
                $d["thumbnail_path"] ?? null,
                $published,
            ];
            if ($id) {
                $a[] = $id;
            }
            $q->execute($a);
            break;
        case "product":
            $name = trim((string) ($d["name"] ?? ""));
            $slug = trim((string) ($d["slug"] ?? ""));
            $price = filter_var($d["price"] ?? null, FILTER_VALIDATE_FLOAT);
            $desc = trim((string) ($d["description"] ?? ""));
            if (
                strlen($name) < 2 ||
                strlen($name) > 180 ||
                !preg_match('/^[a-z0-9-]{2,200}$/', $slug) ||
                $price === false ||
                $price < 0 ||
                strlen($desc) > 5000
            ) {
                json_response(["error" => "Check product fields."], 422);
            }
            $q = $pdo->prepare(
                $id
                    ? "UPDATE products SET name=?,slug=?,description=?,price=?,image_path=?,is_published=? WHERE id=?"
                    : "INSERT INTO products(name,slug,description,price,image_path,is_published) VALUES(?,?,?,?,?,?)",
            );
            $a = [
                $name,
                $slug,
                $desc,
                $price,
                $d["image_path"] ?? null,
                $published,
            ];
            if ($id) {
                $a[] = $id;
            }
            $q->execute($a);
            break;
        default:
            json_response(["error" => "Unsupported content type."], 400);
    }
    json_response(["success" => true]);
} catch (Throwable $e) {
    error_log("save_content: " . $e->getMessage());
    json_response(
        ["error" => "Content could not be saved. Check for a duplicate slug."],
        500,
    );
}
