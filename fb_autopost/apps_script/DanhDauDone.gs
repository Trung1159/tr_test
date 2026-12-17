/**
 * Đổi tên mẫu đã đăng thành "... (DONE)" trên Google Drive.
 * Tool đăng bài (GitHub Actions) gọi web app này sau khi đăng xong 1 mẫu.
 *
 * Cài đặt (1 lần):
 *  1. Mở https://script.google.com → Dự án mới → dán toàn bộ file này vào Code.gs → Lưu.
 *  2. Chọn hàm "taoMaBiMat" → Chạy → cấp quyền → xem Nhật ký thực thi, chép mã bí mật.
 *  3. Triển khai → Tùy chọn triển khai mới → loại "Ứng dụng web":
 *       Thực thi với tư cách: Tôi; Người có quyền truy cập: Bất kỳ ai → Triển khai → chép URL.
 *  4. GitHub → Settings → Secrets and variables → Actions → thêm 2 secret:
 *       DRIVE_RENAME_URL = URL ở bước 3, DRIVE_RENAME_TOKEN = mã bí mật ở bước 2.
 *
 * Cập nhật code (khi có bản mới): dán đè toàn bộ file → Lưu → Triển khai → Quản lý triển khai →
 *   bấm biểu tượng bút chì → Phiên bản: "Phiên bản mới" → Triển khai (URL giữ nguyên).
 *
 * Tin (Story) lên đúng lúc bài lên (bản 3; GitHub hay bỏ lượt hẹn giờ nên Apps Script gọi thay):
 *  5. GitHub → ảnh đại diện → Settings → Developer settings → Personal access tokens → Fine-grained tokens →
 *     Generate new token: Repository access = Only select repositories → tr_test;
 *     Permissions → Repository permissions → Actions = Read and write → Generate → chép token.
 *  6. Apps Script → Cài đặt dự án (bánh răng bên trái) → Thuộc tính tập lệnh → Thêm thuộc tính:
 *     GITHUB_TOKEN = token ở bước 5 → Lưu.
 *  7. Chọn hàm "caiLichTin" → Chạy → cấp quyền. Nhật ký thực thi phải có "Đã gọi đăng tin".
 *  Token chỉ chạy được workflow của repo tr_test (không đọc/sửa được code). Hết hạn thì tạo token mới, thay ở bước 6.
 *
 * An toàn: chỉ nhận yêu cầu có đúng mã bí mật, chỉ đổi tên mục nằm trong thư mục sản phẩm
 * ROOT_ID và chỉ thêm đuôi " (DONE)". Trong thư mục VIDEO_FOLDER_ID: lưu video/caption TikTok vào thư mục
 * con theo ngày, sắp xếp (di chuyển, đổi tên) file NẰM TRONG thư mục Video và bỏ vào thùng rác những thư
 * mục con đã trống; video được làm lại thì bản cũ chuyển vào "Ảnh và video thử/Bản cũ". Không xoá file nào,
 * không đụng tới gì ngoài thư mục Video.
 *
 * Phiên bản 2 (16/12/2026): thêm thư mục con theo ngày cho video TikTok.
 * Phiên bản 3 (16/12/2026): lịch gọi đăng Tin (Story) ngay sau giờ đăng bài.
 * Phiên bản 4 (17/12/2026): gọi thêm lượt làm bài dự phòng lúc 06:30 và 22:00 (lịch GitHub hay bỏ lượt),
 *   báo hạn token GitHub và kết quả lần gọi gần nhất cho lượt kiểm tra của tool.
 *   Cập nhật: dán đè file → Lưu → Triển khai → Quản lý triển khai → bút chì → Phiên bản mới → Triển khai.
 *   Không cần chạy lại caiLichTin (lịch 10 phút giữ nguyên).
 */
const ROOT_ID = '1elgckYJg6xup25YIJuWxya3yE6Qwjdnq';
const DONE = ' (DONE)';
// Thư mục "Video" lưu video Reels để tự đăng TikTok (mã lấy từ link thư mục)
const VIDEO_FOLDER_ID = '1bzQtOAjwRf0mPJucRNyvtvkS5VLuYMK_';
const VERSION = 4;
const MAX_DEPTH = 3; // Video/Đã qua/<ngày>/file

function taoMaBiMat() {
  const ma = Utilities.getUuid().replace(/-/g, '');
  PropertiesService.getScriptProperties().setProperty('TOKEN', ma);
  Logger.log('Mã bí mật (dán vào secret DRIVE_RENAME_TOKEN): ' + ma);
}

// ---------------------------------------------------------------------------
// Tin (Story): Facebook không cho hẹn giờ tin, workflow fb-story.yml đăng tin cho bài vừa lên.
// Lịch của GitHub hay bị bỏ, nên cứ 10 phút Apps Script xem giờ; trong 35 phút sau mỗi giờ đăng bài thì gọi
// workflow (bài đã có tin thì workflow tự bỏ qua, gọi nhiều lần không đăng trùng).
// ---------------------------------------------------------------------------
const REPO = 'trung1159/tr_test';
const STORY_WORKFLOW = 'fb-story.yml';
// Giờ bài lên Page (giờ VN, theo publish_times trong config.json): ảnh, bài nội dung, Reels dự phòng, Reels
const GIO_DANG = ['11:30', '17:00', '18:00', '20:00'];
const CUA_SO_PHUT = 35;
// Lượt làm bài dự phòng (fb-daily-post.yml, auto=true như lượt hẹn giờ): 06:30 hẹn bài nội dung, cập nhật sổ;
// 22:00 làm mẫu ngày mai nếu buổi sáng chưa làm được. Mẫu đã làm thì workflow tự bỏ qua.
const DAILY_WORKFLOW = 'fb-daily-post.yml';
const GIO_LAM_BAI = ['06:30', '22:00'];
const CUA_SO_LAM_BAI = 9; // trigger 10 phút/lần: mỗi giờ trên chỉ rơi vào cửa sổ đúng 1 lần

function caiLichTin() {
  if (!PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN')) {
    throw new Error('Chưa có GITHUB_TOKEN: Cài đặt dự án → Thuộc tính tập lệnh → Thêm thuộc tính');
  }
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'chayTin'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('chayTin').timeBased().everyMinutes(10).create();
  Logger.log('Đã cài lịch: cứ 10 phút xem giờ, gọi đăng tin trong ' + CUA_SO_PHUT + ' phút sau ' + GIO_DANG.join(', '));
  Logger.log(goiTin()); // gọi thử 1 lần ngay
}

function coLichTin() {
  return ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'chayTin'; });
}

function sauGio(phut, ds, tu, den) {
  return ds.some(function (g) {
    const p = g.split(':');
    const sau = phut - (Number(p[0]) * 60 + Number(p[1]));
    return sau >= tu && sau <= den;
  });
}

function chayTin() {
  const hm = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'HH:mm').split(':');
  const phut = Number(hm[0]) * 60 + Number(hm[1]);
  if (sauGio(phut, GIO_DANG, 2, CUA_SO_PHUT)) Logger.log(goiTin());
  if (sauGio(phut, GIO_LAM_BAI, 0, CUA_SO_LAM_BAI)) Logger.log(goiLamBai());
}

// Gọi 1 workflow của repo; ghi lại kết quả và hạn token (GitHub trả hạn token trong header mỗi lần gọi)
function goiWorkflow(workflow, khoa) {
  const props = PropertiesService.getScriptProperties();
  const res = UrlFetchApp.fetch('https://api.github.com/repos/' + REPO + '/actions/workflows/' + workflow + '/dispatches', {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    headers: githubHeaders(),
    payload: JSON.stringify({ ref: 'main', inputs: { auto: 'true' } }),
  });
  const code = res.getResponseCode();
  luuHanToken(res);
  props.setProperty(khoa, Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'HH:mm dd/MM') + ' → ' + code);
  return code;
}

function goiTin() {
  const code = goiWorkflow(STORY_WORKFLOW, 'LAN_GOI_TIN');
  return code === 204 ? 'Đã gọi đăng tin' : 'Gọi đăng tin lỗi ' + code;
}

function goiLamBai() {
  const code = goiWorkflow(DAILY_WORKFLOW, 'LAN_GOI_LAM_BAI');
  return code === 204 ? 'Đã gọi lượt làm bài dự phòng' : 'Gọi lượt làm bài lỗi ' + code;
}

function githubHeaders() {
  const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  return { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
}

function luuHanToken(res) {
  const h = res.getAllHeaders();
  const k = Object.keys(h).filter(function (x) { return x.toLowerCase() === 'github-authentication-token-expiration'; })[0];
  if (k) PropertiesService.getScriptProperties().setProperty('GITHUB_TOKEN_HET_HAN', String(h[k]));
}

// Token GitHub còn dùng được không (gọi thử đọc repo, không chạy gì) và hạn của nó, cho lượt kiểm tra của tool
function kiemTraToken() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('GITHUB_TOKEN')) return { ok: false, error: 'chưa có GITHUB_TOKEN' };
  const res = UrlFetchApp.fetch('https://api.github.com/repos/' + REPO, { muteHttpExceptions: true, headers: githubHeaders() });
  luuHanToken(res);
  return { ok: res.getResponseCode() === 200, code: res.getResponseCode(), expires: props.getProperty('GITHUB_TOKEN_HET_HAN') || '' };
}

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    const token = PropertiesService.getScriptProperties().getProperty('TOKEN');
    if (!token || req.token !== token) return tra({ ok: false, error: 'Sai mã bí mật' });
    if (req.ping) {
      const props = PropertiesService.getScriptProperties();
      return tra({ ok: true, ping: true, version: VERSION, video_folder: !!thuMucVideo(), story_trigger: coLichTin(),
                   github_token: kiemTraToken(), last_story_call: props.getProperty('LAN_GOI_TIN') || '',
                   last_daily_call: props.getProperty('LAN_GOI_LAM_BAI') || '' });
    }
    if (req.upload) return luuVideo(req.upload);
    if (req.video_list) return dsVideo();
    if (req.video_moves) return sapXepVideo(req.video_moves);

    let item, isFolder = true;
    try { item = DriveApp.getFolderById(req.id); } catch (err) { item = DriveApp.getFileById(req.id); isFolder = false; }
    if (!namTrongGoc(item)) return tra({ ok: false, error: 'Mục không nằm trong thư mục sản phẩm' });

    const name = item.getName().trim();
    if (/\(DONE\)/i.test(name)) return tra({ ok: true, name: name });
    let moi = name + DONE;
    const dot = name.lastIndexOf('.');
    if (!isFolder && dot > 0) moi = name.slice(0, dot) + DONE + name.slice(dot); // giữ đuôi .jpg
    item.setName(moi);
    return tra({ ok: true, name: moi });
  } catch (err) {
    return tra({ ok: false, error: String(err) });
  }
}

function thuMucVideo() {
  try { return DriveApp.getFolderById(VIDEO_FOLDER_ID); } catch (err) { return null; }
}

// Thư mục con trong Video theo đường dẫn "A/B" (chưa có thì tạo)
const DA_MO = {};
function thuMucCon(duongDan) {
  const key = String(duongDan || '');
  if (DA_MO[key]) return DA_MO[key];
  let f = thuMucVideo();
  if (!f) return null;
  for (const phan of key.split('/')) {
    const ten = phan.trim();
    if (!ten) continue;
    const co = f.searchFolders('title = "' + ten.replace(/["\\]/g, '\\$&') + '" and trashed = false');
    f = co.hasNext() ? co.next() : f.createFolder(ten);
  }
  DA_MO[key] = f;
  return f;
}

function luuVideo(up) {
  const folder = up.folder ? thuMucCon(up.folder) : thuMucVideo();
  if (!folder) return tra({ ok: false, error: 'Không mở được thư mục video ' + VIDEO_FOLDER_ID });
  const name = String(up.name || 'reel.mp4').replace(/[\/]/g, '-');
  const old = folder.getFilesByName(name);
  if (old.hasNext() && up.replace) {
    // Thay bằng bản mới: bản cũ đổi tên "(cũ) ..." và chuyển vào "Ảnh và video thử/Bản cũ" (không xoá)
    while (old.hasNext()) {
      const f = old.next();
      f.setName('(cũ) ' + name);
      f.moveTo(thuMucCon('Ảnh và video thử/Bản cũ'));
    }
  } else if (old.hasNext()) {
    const f = old.next();
    // Ghi đè nội dung file chữ (caption.txt) khi được yêu cầu; video thì giữ nguyên
    if (up.overwrite && /^text\//.test(up.mime || '')) {
      f.setContent(Utilities.newBlob(Utilities.base64Decode(up.data)).getDataAsString('UTF-8'));
      return tra({ ok: true, id: f.getId(), url: f.getUrl(), updated: true });
    }
    return tra({ ok: true, id: f.getId(), url: f.getUrl(), existed: true });
  }
  const blob = Utilities.newBlob(Utilities.base64Decode(up.data), up.mime || 'video/mp4', name);
  const file = folder.createFile(blob);
  return tra({ ok: true, id: file.getId(), url: file.getUrl(), folder: up.folder || '' });
}

// Danh sách file trong thư mục Video (kể cả thư mục con): [{id, name, folder: "A/B"}]
function dsVideo() {
  const goc = thuMucVideo();
  if (!goc) return tra({ ok: false, error: 'Không mở được thư mục video ' + VIDEO_FOLDER_ID });
  const files = [], folders = [];
  (function duyet(f, duong, sau) {
    const it = f.searchFiles('trashed = false');
    while (it.hasNext()) {
      const x = it.next();
      files.push({ id: x.getId(), name: x.getName(), folder: duong });
    }
    if (sau >= MAX_DEPTH) return;
    const con = f.searchFolders('trashed = false');
    while (con.hasNext()) {
      const c = con.next();
      const p = duong ? duong + '/' + c.getName() : c.getName();
      folders.push(p);
      duyet(c, p, sau + 1);
    }
  })(goc, '', 0);
  return tra({ ok: true, files: files, folders: folders });
}

// Sắp xếp: ds.files = [{id, folder: "A/B" ("" = thư mục Video), name?: tên mới}]; ds.remove_empty: bỏ thư mục trống
function sapXepVideo(ds) {
  const goc = thuMucVideo();
  if (!goc) return tra({ ok: false, error: 'Không mở được thư mục video ' + VIDEO_FOLDER_ID });
  let moved = 0, removed = 0;
  const errors = [];
  for (const mv of ds.files || []) {
    try {
      const file = DriveApp.getFileById(mv.id);
      if (!trongVideo(file)) { errors.push(mv.id + ': không nằm trong thư mục Video'); continue; }
      if (mv.name) file.setName(String(mv.name).replace(/[\/]/g, '-'));
      if (mv.folder !== undefined && mv.folder !== null) file.moveTo(mv.folder ? thuMucCon(mv.folder) : goc);
      moved++;
    } catch (err) {
      errors.push(mv.id + ': ' + err);
    }
  }
  if (ds.remove_empty) removed = boThuMucTrong(goc, 0);
  return tra({ ok: true, moved: moved, removed: removed, errors: errors });
}

function boThuMucTrong(f, sau) {
  let n = 0;
  const con = f.searchFolders('trashed = false');
  while (con.hasNext()) {
    const c = con.next();
    if (sau < MAX_DEPTH) n += boThuMucTrong(c, sau + 1);
    if (!c.searchFiles('trashed = false').hasNext() && !c.searchFolders('trashed = false').hasNext()) {
      c.setTrashed(true);
      n++;
    }
  }
  return n;
}

function trongVideo(item) {
  let level = [item];
  for (let depth = 0; depth < MAX_DEPTH + 2 && level.length; depth++) {
    const next = [];
    for (const it of level) {
      const parents = it.getParents();
      while (parents.hasNext()) {
        const p = parents.next();
        if (p.getId() === VIDEO_FOLDER_ID) return true;
        next.push(p);
      }
    }
    level = next;
  }
  return false;
}

function namTrongGoc(item) {
  let level = [item];
  for (let depth = 0; depth < 6 && level.length; depth++) {
    const next = [];
    for (const it of level) {
      const parents = it.getParents();
      while (parents.hasNext()) {
        const p = parents.next();
        if (p.getId() === ROOT_ID) return true;
        next.push(p);
      }
    }
    level = next;
  }
  return false;
}

function tra(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
