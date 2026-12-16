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
 * An toàn: chỉ nhận yêu cầu có đúng mã bí mật, chỉ đổi tên mục nằm trong thư mục sản phẩm
 * ROOT_ID và chỉ thêm đuôi " (DONE)". Trong thư mục VIDEO_FOLDER_ID: lưu video/caption TikTok vào thư mục
 * con theo ngày, sắp xếp (di chuyển, đổi tên) file NẰM TRONG thư mục Video và bỏ vào thùng rác những thư
 * mục con đã trống; video được làm lại thì bản cũ chuyển vào "Ảnh và video thử/Bản cũ". Không xoá file nào,
 * không đụng tới gì ngoài thư mục Video.
 *
 * Phiên bản 2 (16/12/2026): thêm thư mục con theo ngày cho video TikTok.
 */
const ROOT_ID = '1elgckYJg6xup25YIJuWxya3yE6Qwjdnq';
const DONE = ' (DONE)';
// Thư mục "Video" lưu video Reels để tự đăng TikTok (mã lấy từ link thư mục)
const VIDEO_FOLDER_ID = '1bzQtOAjwRf0mPJucRNyvtvkS5VLuYMK_';
const VERSION = 2;
const MAX_DEPTH = 3; // Video/Đã qua/<ngày>/file

function taoMaBiMat() {
  const ma = Utilities.getUuid().replace(/-/g, '');
  PropertiesService.getScriptProperties().setProperty('TOKEN', ma);
  Logger.log('Mã bí mật (dán vào secret DRIVE_RENAME_TOKEN): ' + ma);
}

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    const token = PropertiesService.getScriptProperties().getProperty('TOKEN');
    if (!token || req.token !== token) return tra({ ok: false, error: 'Sai mã bí mật' });
    if (req.ping) return tra({ ok: true, ping: true, version: VERSION, video_folder: !!thuMucVideo() });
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
