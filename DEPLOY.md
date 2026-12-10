# Triển khai SAVIS lên VPS

Website chạy trong Docker sau Cloudflare Tunnel. Image được build trên GitHub Actions (`.github/workflows/build.yml`) và lưu ở GHCR. VPS chỉ kéo image về chạy, không build.

```
Cloudflare (DNS, WAF, Access) → Tunnel → cloudflared → app (Next.js + Payload) → postgres
```

Không cổng nào của SAVIS được publish ra host. `/admin` và `/api` đi qua Cloudflare Access, và app kiểm tra lại JWT của Access (`src/proxy.ts`). Ảnh và PDF công khai ở `/media/<tên-file>`.

## Biến môi trường (`~/savis/.env`)

Mẫu ở `.env.example`. Không commit file này.

| Biến | Ý nghĩa |
|---|---|
| `PAYLOAD_SECRET` | `openssl rand -hex 32`. Mất thì mọi phiên đăng nhập hết hiệu lực. Backup riêng. |
| `POSTGRES_PASSWORD` | Chỉ chữ và số (`openssl rand -hex 24`), vì được đặt trong URL. |
| `SERVER_URL` | Địa chỉ công khai, hiện là `https://savis-group.com`. Dùng cho CSRF và CORS. |
| `ALLOWED_ORIGINS` | Origin bổ sung, cách nhau bằng dấu phẩy. Thường để trống hoặc trùng `SERVER_URL`. |
| `INDEXABLE_HOST` | `savis-group.com` (mặc định khi để trống). Host khác (hostname tạm, localhost) tự nhận `X-Robots-Tag: noindex`. |
| `CF_ACCESS_TEAM_DOMAIN`, `CF_ACCESS_AUD` | Của Access application. Thiếu thì production từ chối `/admin` và `/api` (503). |
| `CF_ACCESS_MCP_AUD` | Tùy chọn. AUD của Access application riêng cho `/api/mcp` (xem mục MCP). Chỉ mở được đường dẫn đó. |
| `TUNNEL_TOKEN` | Từ Cloudflare Zero Trust → Tunnels. |
| `HUBSPOT_PORTAL_ID`, `HUBSPOT_FORM_ID` | Tùy chọn. Có cả hai thì tin nhắn từ form liên hệ được gửi thêm sang form HubSpot (xem cột `hubspot` trong Leads → Inquiries: sent hoặc failed). Bỏ trống thì chỉ lưu trong Payload. |
| `HUBSPOT_RESOURCE_FORM_ID` | Tùy chọn, cần cùng `HUBSPOT_PORTAL_ID`. Form HubSpot nhận yêu cầu xin report/whitepaper (xem mục "Report và whitepaper"). Bỏ trống thì yêu cầu chỉ lưu trong Payload (Leads → Document requests). |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Tùy chọn. Có cả hai thì form liên hệ và form xin report hiện Cloudflare Turnstile, server từ chối lần gửi không qua kiểm tra (xem mục "Chống spam form"). Thiếu một trong hai thì form chạy như cũ. Secret key là bí mật. |
| `CLOUDFLARED_TAG` | Phiên bản `cloudflared` cố định, lấy ở trang releases của cloudflared. |
| `SAVIS_IMAGE_TAG` | Do `deploy.sh` ghi. Không sửa tay. |

## Lần đầu

1. Trên VPS: `mkdir -p ~/savis && cd ~/savis`, chép `docker-compose.yml`, `deploy.sh`, `backup.sh` vào, `chmod +x deploy.sh backup.sh`, tạo `.env`.
2. Đăng nhập GHCR (token classic chỉ có `read:packages`, tự nhập, không lưu vào repo): `docker login ghcr.io -u <tên-github>`.
3. Lấy mã commit (7 ký tự) trên `main` có run GitHub Actions xanh, rồi: `./deploy.sh <mã-commit>`.
4. Nạp dữ liệu mẫu một lần: `docker compose run --rm tools npm run seed`.
5. Mở `<SERVER_URL>/admin`, đăng nhập Access, tạo tài khoản đầu tiên. Tài khoản này tự thành admin.

## Phát hành

`main` được bảo vệ: mọi thay đổi đi qua pull request, kể cả của tài khoản admin. Không push thẳng, không force push. Chỉ dùng squash merge, nhánh tự xoá sau khi merge.

1. Tạo nhánh từ `main` mới nhất, sửa và thử ở máy (mục "Dev và test trước khi lên prod").
2. Push nhánh, mở pull request (`gh pr create`).
3. Hai check bắt buộc phải xanh:
   - `check`: kiểm tra kiểu (`tsc`) và `npm run check`.
   - `audit`: build hai image, migrate một Postgres trống, khởi động, gọi API đọc database, quét các trang trong sitemap.
4. Nhánh phải cập nhật theo `main` mới merge được (`gh pr update-branch`, chờ check chạy lại). Rồi squash merge.
5. Chờ run trên `main` xanh: `check` chạy lại, sau đó job `images` đẩy image lên GHCR. `audit` không chạy lại (hiện "skipped"): nhánh đã cập nhật theo `main` và đạt `audit` ở pull request, nên mã sau squash merge chính là mã đã quét.
6. Nếu bản này đổi `docker-compose.yml`, `deploy.sh` hoặc `backup.sh`: chép file mới lên `~/savis`.
7. Trên VPS: `./deploy.sh <mã-commit>`, với mã là 7 ký tự đầu của commit **trên `main`** (không phải commit của nhánh). Mỗi lúc chỉ một người deploy. Nếu bản này mang theo bài viết mới có ảnh thì chép ảnh lên VPS trước (mục "Bài viết và ảnh đi kèm bản phát hành").
8. Nếu đổi cách viết trong `src/lib/wording.ts` và nội dung trong CMS cũng phải đổi: `./backup.sh`, `docker compose run --rm tools npm run wording:cms` để xem trước, rồi chạy lại với `-e WRITE=1`.
9. Mở website và `/admin`. Ở máy dev chạy `npm run audit -- https://savis-group.com`.

Audit trong CI chỉ thấy nội dung đóng gói sẵn trong mã: không kiểm tra nội dung trên CMS, form, `/admin` hay giao diện.

`deploy.sh` làm theo thứ tự: chụp `pg_dump` vào `backups/` → kéo image → chạy migration → nhập bài mới (mặc định; bỏ qua bằng `--skip-import`) → khởi động lại → chờ `healthy` → làm nóng trang → ghi tag đang chạy (`.deploy-current`) và tag trước đó (`.deploy-previous`). Giữ 14 bản backup gần nhất và 3 bản image SAVIS mới nhất (cùng bản đang chạy và bản trước đó; đổi số bằng `KEEP_IMAGES=5 ./deploy.sh ...`). Bản image cũ hơn vẫn còn trên GHCR, rollback về đó thì `deploy.sh` kéo lại.

- **Nhập bài** chỉ tạo bài trong `src/data/mockup/news.json` mà CMS chưa có; bài đã sửa hoặc xoá trong admin được bỏ qua. `--import-articles` vẫn được chấp nhận (trước đây phải bật bằng cờ này).
- **`healthy`** nghĩa là `/healthz` trả 200: app đọc được database. Trang này trả 503 khi database lỗi, không có chi tiết, không được cache. Kiểm tra tay: `docker compose exec app node -e "fetch('http://127.0.0.1:3000/healthz').then(r=>console.log(r.status))"`.
- **Làm nóng:** image được build không có database, nên mỗi trang dựng sẵn mang dữ liệu đóng gói cho tới lần làm mới đầu tiên. `deploy.sh` gọi hai lần `/`, `/insights`, `/search-index`, `/sitemap.xml`, `/sitemap`, `/resources`, `/customers`, `/insights/rss.xml` (menu đi kèm mọi trang), rồi gọi một lần mỗi bài trong `sitemap.xml`. Lỗi ở bước này chỉ cảnh báo.
- **Database lỗi khi website đang chạy:** bài viết và report không còn đổi sang dữ liệu đóng gói. Website tiếp tục phục vụ bản tốt gần nhất trong cache; trang chưa từng được dựng (hoặc `/search?q=`) trả 500 trong vài giây (tối đa khoảng 3 giây, sau đó gần như ngay lập tức) cho tới khi database trở lại. Riêng menu Solutions/Industries ở header và footer dùng danh mục đóng gói, không lưu vào cache dữ liệu, nên menu từ CMS quay lại ở lần đọc thành công kế tiếp. `docker compose ps` hiện app `unhealthy`.

### Khi khẩn cấp

Website lỗi sau khi deploy: rollback trên VPS (mục Rollback), không cần đụng GitHub.

Nếu buộc phải đưa thay đổi vào `main` khi check chưa xanh, tài khoản admin tạm bỏ áp dụng cho admin, làm xong bật lại ngay:

```
gh api -X DELETE repos/savis-studio/savis-group-nextjs/branches/main/protection/enforce_admins   # tạm tắt
gh api -X POST   repos/savis-studio/savis-group-nextjs/branches/main/protection/enforce_admins   # bật lại
```

Chú ý: trên `main`, job `images` chỉ chờ `check`, vì `audit` đã chạy ở pull request. Thay đổi đưa thẳng vào `main` theo cách này sẽ ra image mà **chưa qua `audit`**; trước khi deploy, chạy `audit` cho nó bằng tay (`gh workflow run build.yml --ref main`) và chờ xanh. Check báo sai thì sửa check đó trong một pull request.

## Thêm hoặc đổi schema

Payload production không tự đồng bộ schema. Khi sửa collection hoặc field, tạo migration trên máy dev với Postgres và commit:

```
DATABASE_URL=postgres://... npx payload migrate:create <tên>
```

`deploy.sh` sẽ chạy migration mới khi phát hành.

## Video sản phẩm

114 video sản phẩm (khoảng 200 MB) **không nằm trong git và không nằm trong image**. Trong repo chỉ có ảnh poster (`public/images/video/<slug>.jpg`). File mp4 ở thư mục `films/` cạnh `docker-compose.yml`, được mount chỉ-đọc vào `/app/films` và phát ở `/film/<slug>.mp4` (route `src/app/(frontend)/film/[file]/route.ts`, có range request để tua). Video nào thiếu file thì tự ẩn khỏi trang, nên có thể chép dần.

Chép lên VPS (từ máy dev, thư mục `films/` có sau khi chạy `python scripts/install-films.py`):

```
rsync -av --chmod=F644,D755 films/ <vps>:~/savis/films/
```

Thư mục được mount hai lần: `/app/films` (để trang biết video nào có) và `/app/public/film` (Next phát `/film/<slug>.mp4` như file tĩnh, nhờ vậy Cloudflare xử lý đúng yêu cầu `Range` và tua được). Next chỉ liệt kê `public/` lúc khởi động, nên sau khi chép thêm video mới phải chạy `docker compose restart app`; file đã có thì thay trực tiếp. Nếu thư mục chưa có khi `docker compose up`, Docker tự tạo một thư mục rỗng thuộc root, vẫn đọc được.

**Không được backup**: `backup.sh` chỉ gói database, volume `media` và `.env`. Giữ bản gốc của `films/` ở nơi khác (ổ chia sẻ của nhóm hoặc Drive). Mất VPS thì chép lại từ bản đó.

## Bài viết và ảnh đi kèm bản phát hành

Bài viết và ảnh nằm trong Payload (database và volume `media`), nên deploy code không tự thêm bài. Khi bản phát hành mang theo bài mới trong `src/data/mockup/news.json`:

1. Ảnh không nằm trong git. Trên máy dev chúng ở `src/data/insight-media/` (danh sách trong `src/data/mockup/news-media.json`). Chép lên VPS:

```
scp -r src/data/insight-media <vps>:~/savis/
```

2. Trên VPS, bài được nhập **trong lúc deploy** (mặc định), trước khi bản web mới khởi động (nhập sau khi đã khởi động thì vài trang mới báo 404 trong một, hai phút). Chép ảnh trước khi deploy: bài nhập khi thiếu ảnh sẽ không có ảnh cho tới khi nhập lại với `UPDATE`.

```
./backup.sh
SAVIS_IMAGE_TAG=<mã-commit> docker compose run --rm -e DRY=1 tools npm run import:insights  # xem trước bằng image mới
./deploy.sh <mã-commit>                                                                     # deploy và tạo bài chưa có
rm -rf ~/savis/insight-media                                                                # ảnh đã nằm trong Payload
```

Để ghi đè cả bài đã có, thêm `-e UPDATE=press` vào lệnh xem trước và đặt `UPDATE=press` trước `./deploy.sh`. Bản phát hành có migration thì lệnh xem trước có thể lỗi vì database chưa đổi: bỏ qua bước đó. Nhập báo lỗi thì bản web mới vẫn khởi động và `deploy.sh` kết thúc với mã lỗi. Chạy riêng sau khi đã deploy: `docker compose run --rm tools npm run import:insights`.

Không đặt `UPDATE` thì chỉ tạo bài chưa có. `UPDATE` nhận danh sách slug, `press` hoặc `all`. Bài đã được sửa hoặc xoá trong admin (theo audit log) được bỏ qua; `FORCE=1` bỏ qua bảo vệ này. Thiếu file ảnh thì bài được nhập không kèm ảnh đó; chạy lại với `UPDATE` sau khi bổ sung. Trang tự làm mới sau khoảng 1 phút.

`npm run staging:seed` ở máy dev tự lấy ảnh trong thư mục trên nếu có.

## Report và whitepaper

Trang `/resources/reports` và trang của từng tài liệu chỉ hiện những mục đã **Publish** trong CMS (collection "Reports & whitepapers"). Website không chứa PDF: người đọc điền form, yêu cầu được lưu ở Leads → Document requests và gửi sang HubSpot, nhân viên kinh doanh gửi tài liệu. Khi chưa publish mục nào, menu và link vẫn dẫn về `/contact`.

**Form HubSpot "Resource request"** (tạo một lần): các trường `email`, `firstname`, `lastname`, `company`, `country` (text một dòng), `jobtitle`, `phone`, `requested_document` (text một dòng), `resource_marketing_optin` (một ô checkbox). Tên trường phải đúng như trên, chỉ ba trường đầu và `requested_document` nên để bắt buộc, không bật CAPTCHA, bật email báo cho sales. Đặt Form ID vào `HUBSPOT_RESOURCE_FORM_ID` rồi `docker compose up -d app`.

**Nhập 58 tài liệu** (một lần, hoặc khi có bản trích mới). Dữ liệu không nằm trong git vì repo công khai. Trên máy có bản mockup:

```bash
node scripts/extract-reports.mjs <mockup page.html>     # ghi src/data/report-import/reports.json
scp -r src/data/report-import <vps>:~/savis/report-import
scp docker-compose.yml <vps>:~/savis/                   # tools cần volume report-import
```

Trên VPS, trong `~/savis`:

```bash
./backup.sh
docker compose run --rm -e DRY=1 tools npm run import:reports   # xem trước
docker compose run --rm tools npm run import:reports            # tạo bản nháp, không ghi đè mục đã có
rm -rf report-import
```

Sau đó MKT kiểm tra và Publish từng mục trong admin. `UPDATE=slug` (hoặc `all`) ghi đè bản nháp chưa ai sửa.

**Sửa link trong bài viết** (sau khi đã publish): các link tới report trong bài cũ đang trỏ về `/insights`.

```bash
docker compose run --rm tools npm run link:reports                # xem trước
./backup.sh
docker compose run --rm -e WRITE=1 tools npm run link:reports
```

Chỉ link tới mục đã publish được đổi, nên có thể chạy lại sau mỗi đợt publish.

## Rollback

- **Chỉ code:** `./deploy.sh "$(cat .deploy-previous)" --skip-import`.
- **Bản lỗi đã chạy migration:** đổi code là không đủ. Khôi phục từ file `backups/pre-<tag-lỗi>-*.dump` chụp ngay trước lần đó. Bài viết và tin nhắn liên hệ tạo sau thời điểm đó sẽ mất, nên chụp thêm một bản trước:
  ```
  ./backup.sh
  docker compose stop app
  docker compose exec -T postgres dropdb -U savis --force savis
  docker compose exec -T postgres createdb -U savis savis
  docker compose exec -T postgres pg_restore -U savis -d savis --no-owner --exit-on-error < backups/<file>.dump
  ./deploy.sh "$(cat .deploy-previous)" --skip-import
  ```

Sau khi rollback, `.deploy-previous` trỏ vào bản lỗi: đừng chạy lại lệnh rollback.

## Vai trò trong admin

Mỗi user có một hoặc nhiều vai trò. Chỉ Admin đổi được vai trò, kể cả của chính mình.

| Vai trò | Được làm |
|---|---|
| **Admin** | Mọi thứ: user, khoá MCP, nhật ký, xoá nội dung. |
| **Editor** | Mọi nội dung website (bài viết, report, ảnh, tin tuyển dụng, menu) và đọc leads. Không xoá được. |
| **Recruiter** | Chỉ **Jobs (Careers)**: tạo, sửa, đăng, gỡ tin tuyển dụng. Các mục khác bị ẩn và không có quyền. Không xoá được tin: gỡ bằng cách chuyển về Draft. |

Tạo tài khoản cho HR: **Security → Users → Create New**, nhập email và mật khẩu tạm, chọn vai trò **Recruiter (job postings only)**, bỏ **Editor**, **Save**. Gửi mật khẩu tạm qua kênh riêng và nhờ người đó đổi ngay.

## Bản nháp và MCP

**Bản nháp.** Bài viết có `Save Draft` và `Publish changes`. Website chỉ đọc bài đã xuất bản. Migration `drafts_mcp` đánh dấu mọi bài đang có là đã xuất bản. Rollback qua migration này phải khôi phục database (mục Rollback): code cũ không biết trạng thái nháp nên sẽ hiện cả bài nháp.

**MCP** (`/api/mcp`) cho trợ lý AI tìm, tạo và sửa bài viết. Mặc định mọi thứ AI lưu là bản nháp, kể cả khi sửa bài đang đăng; AI không xoá, không ghi đè bài đang có người mở sửa. Riêng key nào Admin bật **Publish directly** (ô ở cột phải của API Key, mặc định tắt) thì bài nó tạo hoặc sửa được đăng lên website ngay, không qua nháp, trừ khi lệnh gọi truyền `draft: true`; key đó vẫn không xoá được. Chỉ Admin bật được ô này. Chưa có API key thì endpoint từ chối mọi yêu cầu.
AI cũng không thêm hoặc sửa khối **HTML** và **Diagram (HTML)**; khối có sẵn thì gửi lại nguyên văn hoặc bỏ đi.

**Khối HTML** (của cả người và AI) được lọc khi hiển thị: chỉ thẻ chữ và hình vẽ SVG trong `src/lib/sanitize.ts` lên được trang. Script, mã sự kiện, iframe (kể cả video nhúng), form, thẻ `<style>` và liên kết `javascript:` bị bỏ. Cần thêm thẻ nào thì bổ sung vào file đó.

Bật sau khi triển khai:

1. Cloudflare Zero Trust → Access → Service Auth: tạo service token (ví dụ `savis-mcp`). Client Secret chỉ hiện một lần.
2. Access → Applications: tạo application **riêng** cho `savis-group.com/api/mcp`, một policy hành động **Service Auth** chứa đúng token đó. Không thêm token vào application của `/admin` và `/api`.
3. Ghi AUD của application mới vào `CF_ACCESS_MCP_AUD` trong `~/savis/.env`, chép `docker-compose.yml` mới lên VPS, chạy `docker compose up -d app`.
4. Trong admin, bằng tài khoản Admin: tạo user vai trò **Editor** chỉ dùng cho AI, rồi **MCP → API Keys → Create New**: chọn user đó, bấm **Generate new API key** và chép key ngay (không hiện lại), tick Find, Create, Update, **Save**.
5. Kết nối (khoá đặt trong biến môi trường, không ghi vào repo):

```
claude mcp add --transport http savis-payload https://savis-group.com/api/mcp   --header "Authorization: Bearer $SAVIS_MCP_KEY"   --header "CF-Access-Client-Id: $CF_ACCESS_CLIENT_ID"   --header "CF-Access-Client-Secret: $CF_ACCESS_CLIENT_SECRET"
```

Thu hồi: **Revoke API key** hoặc xoá key trong admin, và thu hồi service token ở Cloudflare. Xoá user của AI thì xoá key của user đó trước.

Plugin MCP dựng schema bằng API JavaScript của TypeScript, nên giữ `typescript` dưới phiên bản 7 và để trong `dependencies`. Phiên bản `@payloadcms/plugin-mcp` phải trùng với `payload`.

## Thông báo Teams khi có bản nháp

Khi `TEAMS_WEBHOOK_URL` có giá trị, website gửi một thẻ vào kênh Teams lúc:

- một bài mới được lưu nháp (AI qua MCP, hoặc người trong admin);
- AI lưu bản nháp đè lên một bài đang đăng (chỉ báo lần đầu, các lần sửa tiếp theo của bản nháp đó không báo).

Thẻ ghi tiêu đề, mục, chuyên mục, người tạo, tóm tắt và nút **Mở trong admin**. Gửi lỗi thì bài vẫn được lưu, log app ghi `Teams notice failed`.

Bật:

1. Trong Teams, mở kênh nhận thông báo → **⋯** → **Workflows** → mẫu gửi vào kênh khi nhận được webhook (trigger **When a Teams webhook request is received**; mục "Who can trigger" chọn **Anyone**) → lưu và chép URL.
2. URL này là bí mật. Trên VPS, tự thêm vào `~/savis/.env`: `TEAMS_WEBHOOK_URL='<URL>'` (giữ dấu nháy đơn vì URL có ký tự `&`).
3. Chép `docker-compose.yml` mới lên VPS nếu chưa có, rồi `docker compose up -d app`.

Tắt: xoá dòng đó và chạy lại `docker compose up -d app`, hoặc tắt workflow trong Teams.

## Chống spam form

Form liên hệ (`/contact`) và form xin report (`/resources/reports/<slug>`) gửi bằng POST tới chính trang đó (server action). App đã có honeypot và giới hạn 5 lần / 10 phút cho mỗi IP (IPv6 tính theo dải /64), nhưng giới hạn này nằm trong bộ nhớ, mất khi khởi động lại. Hai lớp chặn thật nằm ở Cloudflare:

**1. Rate limit trên Cloudflare** (Security → WAF → Rate limiting rules → Create rule):

- Biểu thức (Edit expression):
  `(http.request.method eq "POST" and (http.request.uri.path eq "/contact" or starts_with(http.request.uri.path, "/resources/reports/")))`
- Đếm theo IP. Gói Free: 3 request / 10 giây, chặn (Block) 10 giây. Gói Pro trở lên: 5 request / 1 phút, chặn 10 phút.
- Chỉ POST bị đếm, xem trang bình thường không ảnh hưởng.

**2. Cloudflare Turnstile** (tùy chọn, bật bằng biến môi trường):

1. Cloudflare dashboard → **Turnstile** → **Add widget**. Tên: `SAVIS forms`. Hostname: `savis-group.com` (thêm hostname staging nếu muốn thử ở đó). Widget mode: **Managed**. Không bật pre-clearance.
2. Chép **Site key** và **Secret key**. Trên VPS, thêm vào `~/savis/.env`:
   `TURNSTILE_SITE_KEY=<site key>` và `TURNSTILE_SECRET_KEY=<secret key>`. Secret key là bí mật, không gửi qua chat, không commit.
3. Chép `docker-compose.yml` mới lên `~/savis` nếu chưa có, rồi `docker compose up -d app`.
4. Kiểm tra: mở `/contact`, ô Turnstile hiện trên nút gửi; gửi thử một tin (ghi rõ là test trong nội dung) và xem nó vào Leads → Inquiries. Làm tương tự với một trang report.

Tắt: xoá hai dòng đó (hoặc chỉ một) và chạy lại `docker compose up -d app`; form trở lại như trước. Ở máy dev, để thử có thể dùng cặp khoá thử của Cloudflare (luôn qua): site key `1x00000000000000000000AA`, secret key `1x0000000000000000000000000000000AA`.

Lần gửi bị Turnstile từ chối không được lưu và không sang HubSpot; người dùng thấy "Please complete the security check and send again." và nội dung đã nhập vẫn giữ nguyên.

## Việc thường xuyên

- Backup hằng ngày chạy tự động và đẩy lên Google Drive (mục Backup định kỳ). Chưa có cảnh báo khi lỗi: xem `~/savis/backups/backup.log`. Thử khôi phục định kỳ.
- `deploy.sh` tự xoá image SAVIS cũ (giữ 3 bản). Theo dõi dung lượng đĩa: `df -h /` và `docker system df`. Bộ nhớ đệm build (`docker builder prune -f`) và log hệ thống (`journalctl --vacuum-size=500M`) không tự dọn. Ngày 10/12/2026 ổ đầy 96%: 37 GB image cũ, 10 GB bộ nhớ đệm build, 3,5 GB log; dọn xong còn 62%.
- Tunnel đứt: `docker compose restart cloudflared`.
- Bị khoá khỏi admin: thêm email vào policy Access. Mất toàn bộ admin: đặt lại bằng Local API từ container `tools`.

## Dev và test trước khi lên prod

Máy Windows dùng Docker Engine trong WSL (distro `Ubuntu-24.04`, đổi bằng biến `SAVIS_WSL_DISTRO`). Không cần Docker Desktop. File dùng ở máy là `docker-compose.local.yml`; VPS vẫn chỉ dùng `docker-compose.yml`. Các cổng chỉ mở trên `127.0.0.1`.

| Lệnh | Việc làm |
|---|---|
| `npm run dev` | Dev nhanh với SQLite, không cần Docker. |
| `npm run dev:pg` | Dev với Postgres (cổng 5433). Payload tự đồng bộ schema vào database dev. |
| `npm run db:migration -- <tên>` | Tạo migration Postgres sau khi sửa collection hoặc field. Commit file được tạo. |
| `npm run staging` | Build image production từ mã đang có trên máy, chạy migration, khởi động tại http://localhost:3100. |
| `npm run staging:seed` | Nạp dữ liệu mẫu và bài viết. |
| `npm run staging:check` | Quét các trang trên bản staging. |
| `npm run staging:restore -- <file.dump>` | Thay database staging bằng bản dump rồi migrate: diễn tập đổi schema trên dữ liệu thật. |
| `npm run staging:logs` | Xem log app. |
| `npm run staging:down` / `staging:reset` | Dừng staging (giữ dữ liệu) / xoá luôn dữ liệu staging. |
| `npm run docker:stop` | Dừng mọi container ở máy và cho WSL tắt. |

Trước khi mở pull request: sửa mã → `npm run dev` hoặc `dev:pg` → nếu đổi schema thì `db:migration` → `npm run lint` và `npm run check`. Các bước sau đó ở mục Phát hành.

Không bắt buộc chạy staging ở máy trước khi phát hành: check `audit` trên GitHub build và quét bằng đúng các lệnh `staging` và `staging:check`. Nó dùng database trống, nên không thử nội dung CMS, bước nhập bài hay giao diện; cần xem những thứ đó thì chạy staging ở máy.

Khác với prod: không có Cloudflare Tunnel và Access (`CF_ACCESS_ENFORCE=off`), không gửi HubSpot, image được build ở máy thay vì lấy từ GHCR. Mật khẩu staging nằm trong `.env.staging.local`, tự tạo, không commit. Lần đầu mở `/admin` của staging thì tạo tài khoản admin riêng cho máy.

Bản dump lấy từ prod chứa thông tin khách (Inquiries) và tài khoản: chỉ lấy khi cần, xoá sau khi thử, rồi `npm run staging:reset`.

`next build` cần `PAYLOAD_SECRET` khi `NODE_ENV=production`. Dockerfile đặt giá trị giả chỉ cho bước build, không đưa vào image. Build không cần database: trang được dựng sẵn từ dữ liệu đóng gói trong mã, rồi lấy nội dung CMS ở lần làm mới đầu tiên (khoảng 1 phút). Database lỗi thì trang vẫn hiện dữ liệu đóng gói, nên trang mở được chưa chắc database ổn.

## Backup định kỳ

`backup.sh` (chép lên `~/savis`) chạy bằng cron lúc 02:30 mỗi ngày: `pg_dump` database, nén volume `media`, sao `.env` và `docker-compose.yml` vào `backups/scheduled/<thời-gian>/`, kiểm tra dump đọc được, giữ 7 bản gần nhất. Log ở `backups/backup.log`. Chạy tay: `./backup.sh`.

Bản sao ngoài VPS: tạo `~/savis/.backup.conf` với `BACKUP_REMOTE="<remote-rclone>:<thư-mục>"` (và `~/savis/.backup-pass` chứa mật khẩu mã hoá, chmod 600) rồi script sẽ đẩy lên remote và giữ 14 bản. `.env` chứa bí mật nên không bao giờ được tải lên dạng thô. VPS hiện tại đã cấu hình đích `savis_crypt:daily` trên Google Drive (mục "Khôi phục từ Google Drive").

Khôi phục thử (không đụng database thật):

```
docker compose exec -T postgres psql -U savis -d postgres -c "create database restore_test"
docker compose exec -T postgres pg_restore -U savis -d restore_test --no-owner < backups/scheduled/<thời-gian>/db.dump
docker compose exec -T postgres psql -U savis -d postgres -c "drop database restore_test"
```

## Khôi phục từ Google Drive

Từ 27/11/2026, `backup.sh` trên VPS đẩy bản sao lên Drive qua `savis_crypt`, một remote mã hoá của `rclone` nằm trên `gdrive_backup:SAVIS-VPS-Backups`. Mỗi bản ở `daily/<thời-gian>/` gồm `db.dump`, `media.tar.gz`, `env.gpg`, `docker-compose.yml`, `SHA256SUMS`. Nội dung file được mã hoá (trên Drive có đuôi `.bin`), tên thì đọc được.

Cần **mật khẩu mã hoá** (nội dung `~/savis/.backup-pass`) và giữ một bản ngoài VPS. Mất cả VPS lẫn mật khẩu thì không mở được bản nào.

### 1. Lấy bản sao và giải mã

VPS còn chạy:

```
cd ~/savis
rclone lsf --dirs-only savis_crypt:daily                 # chọn bản
rclone copy savis_crypt:daily/<thời-gian> restore/
```

Mất VPS: mở Google Drive trên web, tải thư mục `SAVIS-VPS-Backups/daily/<thời-gian>` rồi giải nén. Trên máy có `rclone` và `gpg` (Windows dùng Git Bash):

```
read -rs PASS        # dán mật khẩu mã hoá rồi Enter
rclone config create savis_local crypt remote=<thư-mục-đã-giải-nén> \
  filename_encryption=off directory_name_encryption=false password="$PASS" --obscure
rclone copy savis_local: restore/
rclone config delete savis_local; unset PASS
```

Dùng trang web vì kết nối có quyền `drive.file`: `rclone` với client ID khác không thấy các file cũ.

### 2. Kiểm tra

```
(cd restore && grep -v ' env$' SHA256SUMS | sha256sum -c -)             # mọi dòng phải OK
gpg --pinentry-mode loopback -o restore/env -d restore/env.gpg          # hỏi mật khẩu mã hoá
```

`restore/` chứa bí mật và thông tin khách. Xong việc thì xoá: `rm -rf restore`.

### 3. Chuẩn bị VPS mới (bỏ qua nếu VPS còn chạy)

1. Cài Docker. Tạo `~/savis`, chép `docker-compose.yml`, `deploy.sh`, `backup.sh` từ repo, `chmod +x deploy.sh backup.sh`.
2. Chép thư mục `restore/` vào `~/savis`, rồi `install -m 600 restore/env .env`.
3. `docker login ghcr.io` như mục "Lần đầu".
4. Nếu VPS cũ còn chạy `cloudflared`, dừng nó trước: hai máy dùng chung `TUNNEL_TOKEN` thì khách truy cập bị chia cho cả hai.

### 4. Nạp database và tệp

**Bước này xoá database đang chạy.** Chạy trong `~/savis`:

```
./backup.sh                      # chỉ khi VPS còn chạy: giữ lại trạng thái hiện tại
docker compose up -d --wait postgres
docker compose create app        # tạo volume media nếu chưa có
docker compose stop app
docker compose exec -T postgres dropdb -U savis --force savis
docker compose exec -T postgres createdb -U savis savis
docker compose exec -T postgres pg_restore -U savis -d savis --no-owner --exit-on-error < restore/db.dump
docker run --rm -v savis_media:/data -v "$PWD/restore":/in:ro postgres:16-alpine tar -C /data -xzf /in/media.tar.gz
./deploy.sh "$(grep '^SAVIS_IMAGE_TAG=' .env | cut -d= -f2)"
```

`deploy.sh` chạy các migration còn thiếu rồi khởi động app và tunnel. Sau đó mở website, vài bài có ảnh và `/admin` để kiểm tra.

### 5. Bật lại backup trên VPS mới

1. Cài `rclone`, chạy `rclone config` để tạo remote Google Drive tên `gdrive_backup` (quyền `drive.file`, [client ID riêng](https://rclone.org/drive/#making-your-own-client-id)).
2. Dán mật khẩu mã hoá cũ vào `~/savis/.backup-pass`, `chmod 600`.
3. Tạo lại remote mã hoá và cấu hình:

```
cd ~/savis
rclone config create savis_crypt crypt remote=gdrive_backup:SAVIS-VPS-Backups \
  filename_encryption=off directory_name_encryption=false password="$(head -n1 .backup-pass | tr -d '\n')" --obscure
(umask 077; echo 'BACKUP_REMOTE="savis_crypt:daily"' > .backup.conf)
./backup.sh
```

4. `crontab -e`, thêm: `30 2 * * * /root/savis/backup.sh >> /root/savis/backups/backup.log 2>&1`

### Diễn tập

Thử khôi phục định kỳ. Trên máy dev, `npm run staging:restore -- <đường-dẫn>/db.dump` nạp database vào bản staging; xong thì xoá bản dump và chạy `npm run staging:reset`.
