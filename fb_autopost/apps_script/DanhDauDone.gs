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
 * ROOT_ID và chỉ thêm đuôi " (DONE)"; video Reels chỉ được lưu mới vào thư mục VIDEO_FOLDER
 * (thư mục "video FB" bên trong thư mục "Claude") – không xoá, không di chuyển gì.
 */
const ROOT_ID = '1elgckYJg6xup25YIJuWxya3yE6Qwjdnq';
const DONE = ' (DONE)';
const VIDEO_FOLDER = 'video FB';   // thư mục lưu video Reels để tự đăng TikTok
const VIDEO_PARENT = 'Claude';     // nằm bên trong thư mục này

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
    if (req.ping) return tra({ ok: true, ping: true, video_folder: !!thuMucVideo() });
    if (req.upload) return luuVideo(req.upload);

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
  const saved = PropertiesService.getScriptProperties().getProperty('VIDEO_FOLDER_ID');
  if (saved) {
    try { return DriveApp.getFolderById(saved); } catch (err) { /* thư mục đã bị xoá: tìm lại */ }
  }
  const it = DriveApp.getFoldersByName(VIDEO_FOLDER);
  while (it.hasNext()) {
    const f = it.next();
    const parents = f.getParents();
    while (parents.hasNext()) {
      if (parents.next().getName() === VIDEO_PARENT) {
        PropertiesService.getScriptProperties().setProperty('VIDEO_FOLDER_ID', f.getId());
        return f;
      }
    }
  }
  return null;
}

function luuVideo(up) {
  const folder = thuMucVideo();
  if (!folder) return tra({ ok: false, error: 'Không tìm thấy thư mục "' + VIDEO_FOLDER + '" trong "' + VIDEO_PARENT + '"' });
  const name = String(up.name || 'reel.mp4').replace(/[\/]/g, '-');
  const old = folder.getFilesByName(name);
  if (old.hasNext()) { const f = old.next(); return tra({ ok: true, id: f.getId(), url: f.getUrl(), existed: true }); }
  const blob = Utilities.newBlob(Utilities.base64Decode(up.data), up.mime || 'video/mp4', name);
  const file = folder.createFile(blob);
  return tra({ ok: true, id: file.getId(), url: file.getUrl() });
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
