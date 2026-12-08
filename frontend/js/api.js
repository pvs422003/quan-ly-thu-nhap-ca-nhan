/**
 * Module giao tiếp API với Backend Node.js (cổng 3000).
 * Hỗ trợ chạy mượt trên cả http://localhost:3000, Live Server (cổng 5500)
 * và tự động dự phòng bằng LocalStorage nếu chưa bật máy chủ Backend.
 */
const API_BASE =
  window.location.protocol === 'file:'
    ? null
    : window.location.port === '3000'
      ? ''
      : 'http://localhost:3000';

const STORAGE_KEY = 'qltn_thuchi_local_v2';

function todayISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function buildFallbackDb() {
  return {
    users: [
      { id: 1, ho_ten: 'Nguyễn Văn An', ten_dang_nhap: 'an', email: 'an.nguyen@example.com', mat_khau: '123456', muc_tieu_thang: 25000000 },
      { id: 2, ho_ten: 'Trần Thị Bình', ten_dang_nhap: 'binh', email: 'binh.tran@example.com', mat_khau: '123456', muc_tieu_thang: 18000000 },
    ],
    categories: [
      { id: 1, nguoi_dung_id: null, loai: 'THU', ten_danh_muc: 'Lương chính', mau_sac: '#1D4ED8' },
      { id: 2, nguoi_dung_id: null, loai: 'THU', ten_danh_muc: 'Freelance', mau_sac: '#0F766E' },
      { id: 3, nguoi_dung_id: null, loai: 'THU', ten_danh_muc: 'Thưởng & Hoa hồng', mau_sac: '#D97706' },
      { id: 4, nguoi_dung_id: null, loai: 'THU', ten_danh_muc: 'Đầu tư & Cổ tức', mau_sac: '#7C3AED' },
      { id: 5, nguoi_dung_id: null, loai: 'THU', ten_danh_muc: 'Thu nhập khác', mau_sac: '#475569' },
      { id: 6, nguoi_dung_id: null, loai: 'CHI', ten_danh_muc: 'Ăn uống', mau_sac: '#DC2626' },
      { id: 7, nguoi_dung_id: null, loai: 'CHI', ten_danh_muc: 'Nhà ở & Điện nước', mau_sac: '#EA580C' },
      { id: 8, nguoi_dung_id: null, loai: 'CHI', ten_danh_muc: 'Đi lại & Xăng xe', mau_sac: '#CA8A04' },
      { id: 9, nguoi_dung_id: null, loai: 'CHI', ten_danh_muc: 'Mua sắm', mau_sac: '#DB2777' },
      { id: 10, nguoi_dung_id: null, loai: 'CHI', ten_danh_muc: 'Học tập & Giải trí', mau_sac: '#9333EA' },
      { id: 11, nguoi_dung_id: null, loai: 'CHI', ten_danh_muc: 'Chi tiêu khác', mau_sac: '#64748B' },
    ],
    wallets: [
      { id: 1, nguoi_dung_id: 1, ten_vi: 'Tài khoản Vietcombank' },
      { id: 2, nguoi_dung_id: 1, ten_vi: 'Ví điện tử MoMo' },
      { id: 3, nguoi_dung_id: 1, ten_vi: 'Tiền mặt' },
    ],
    transactions: [
      { id: 1, nguoi_dung_id: 1, danh_muc_id: 1, vi_tien_id: 1, loai: 'THU', tieu_de: 'Lương tháng hiện tại', so_tien: 15500000, ngay_giao_dich: todayISO(0), ghi_chu: 'Lương cứng chuyển khoản' },
      { id: 2, nguoi_dung_id: 1, danh_muc_id: 2, vi_tien_id: 2, loai: 'THU', tieu_de: 'Thiết kế Landing Page Freelance', so_tien: 2800000, ngay_giao_dich: todayISO(0), ghi_chu: 'Thanh toán qua MoMo' },
      { id: 3, nguoi_dung_id: 1, danh_muc_id: 6, vi_tien_id: 3, loai: 'CHI', tieu_de: 'Ăn trưa & cà phê', so_tien: 85000, ngay_giao_dich: todayISO(0), ghi_chu: 'Quán gần văn phòng' },
      { id: 4, nguoi_dung_id: 1, danh_muc_id: 7, vi_tien_id: 1, loai: 'CHI', tieu_de: 'Tiền thuê nhà & điện nước', so_tien: 4200000, ngay_giao_dich: todayISO(-1), ghi_chu: 'Thanh toán định kỳ' },
      { id: 5, nguoi_dung_id: 1, danh_muc_id: 8, vi_tien_id: 2, loai: 'CHI', tieu_de: 'Đổ xăng & gửi xe', so_tien: 150000, ngay_giao_dich: todayISO(-1), ghi_chu: 'Chi phí di chuyển' },
    ],
  };
}

function getLocalDb() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed = buildFallbackDb();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
  return JSON.parse(raw);
}

function saveLocalDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem('qltn_current_user') || 'null'); } catch { return null; }
}

async function apiRequest(path, options = {}) {
  const user = getCurrentUser();
  if (API_BASE !== null) {
    try {
      const res = await fetch(`${API_BASE}${path}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(user ? { 'X-User-Id': String(user.id) } : {}),
        },
        ...options,
      });
      const text = await res.text();
      let data = {};
      try { data = text ? JSON.parse(text) : {}; } catch {
        throw new TypeError('Máy chủ không trả về JSON hợp lệ.');
      }
      if (!res.ok) throw new Error(data.message || 'Có lỗi xảy ra từ máy chủ.');
      return data;
    } catch (err) {
      if (err instanceof TypeError) {
        console.warn('Chuyển sang chế độ LocalStorage cục bộ:', err.message);
      } else {
        throw err;
      }
    }
  }
  return localFallbackRequest(path, options, user);
}

function getLocalWeekRange() {
  const now = new Date();
  const day = now.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon);
  const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
  const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return { start: fmt(mon), end: fmt(sun) };
}

function localFallbackRequest(path, options, user) {
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const db = getLocalDb();
  const uid = user?.id || 1;

  if (path === '/api/auth/login' && method === 'POST') {
    const found = db.users.find(
      (u) => u.ten_dang_nhap.toLowerCase() === String(body.ten_dang_nhap || '').trim().toLowerCase() && u.mat_khau === body.mat_khau
    );
    if (!found) throw new Error('Sai tên đăng nhập hoặc mật khẩu.');
    return { user: found, token: `local-${found.id}` };
  }

  if (path.startsWith('/api/categories') && method === 'GET') {
    const urlObj = new URL(path, 'http://localhost');
    const loai = urlObj.searchParams.get('loai') || '';
    return db.categories.filter((c) => !loai || c.loai === loai);
  }

  if (path === '/api/wallets') return db.wallets.filter((w) => w.nguoi_dung_id === uid);

  const ensureCategory = (loai, customName, existingId) => {
    if (customName && String(customName).trim()) {
      const name = String(customName).trim();
      const hit = db.categories.find((c) => c.loai === loai && c.ten_danh_muc.toLowerCase() === name.toLowerCase());
      if (hit) return hit.id;
      const nextId = db.categories.reduce((m, c) => Math.max(m, c.id), 0) + 1;
      db.categories.push({ id: nextId, nguoi_dung_id: uid, loai, ten_danh_muc: name, mau_sac: loai === 'CHI' ? '#E11D48' : '#059669' });
      saveLocalDb(db);
      return nextId;
    }
    return Number(existingId);
  };

  if (path.startsWith('/api/transactions') && method === 'GET') {
    const urlObj = new URL(path, 'http://localhost');
    const type = urlObj.searchParams.get('type') || '';
    const month = urlObj.searchParams.get('month') || '';
    const categoryId = urlObj.searchParams.get('categoryId') || '';
    const keyword = (urlObj.searchParams.get('keyword') || '').toLowerCase();

    const enrich = (i) => {
      const cat = db.categories.find((c) => c.id === i.danh_muc_id);
      const wal = db.wallets.find((w) => w.id === i.vi_tien_id);
      return { ...i, ten_danh_muc: cat?.ten_danh_muc || 'Khác', mau_sac: cat?.mau_sac || '#475569', ten_vi: wal?.ten_vi || 'Chưa chọn ví' };
    };

    const allItems = db.transactions.filter((i) => i.nguoi_dung_id === uid).map(enrich);
    const items = allItems
      .filter((i) => !type || i.loai === type)
      .filter((i) => !month || i.ngay_giao_dich.startsWith(month))
      .filter((i) => !categoryId || i.danh_muc_id === Number(categoryId))
      .filter((i) => !keyword || i.tieu_de.toLowerCase().includes(keyword) || (i.ghi_chu || '').toLowerCase().includes(keyword) || i.ten_danh_muc.toLowerCase().includes(keyword))
      .sort((a, b) => b.ngay_giao_dich.localeCompare(a.ngay_giao_dich) || b.id - a.id);

    const week = getLocalWeekRange();
    const now = new Date();
    const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    let thuTuan = 0, thuThang = 0, chiTuan = 0, chiThang = 0;
    allItems.forEach((i) => {
      const amt = Number(i.so_tien);
      const inW = i.ngay_giao_dich >= week.start && i.ngay_giao_dich <= week.end;
      const inM = i.ngay_giao_dich.startsWith(monthPrefix);
      if (i.loai === 'THU') { if (inW) thuTuan += amt; if (inM) thuThang += amt; }
      else { if (inW) chiTuan += amt; if (inM) chiThang += amt; }
    });

    const groupBy = (loai) => {
      const m = {};
      items.filter((i) => i.loai === loai).forEach((i) => {
        if (!m[i.ten_danh_muc]) m[i.ten_danh_muc] = { ten_danh_muc: i.ten_danh_muc, mau_sac: i.mau_sac, tong_tien: 0 };
        m[i.ten_danh_muc].tong_tien += Number(i.so_tien);
      });
      return Object.values(m).sort((a, b) => b.tong_tien - a.tong_tien);
    };

    return {
      items,
      summary: {
        thu_tuan_nay: thuTuan, thu_thang_nay: thuThang,
        chi_tuan_nay: chiTuan, chi_thang_nay: chiThang,
        so_du_tuan_nay: thuTuan - chiTuan, so_du_thang_nay: thuThang - chiThang,
        so_giao_dich: items.length,
        tuan_hien_tai: `${week.start} → ${week.end}`,
        thang_hien_tai: monthPrefix,
        theo_danh_muc_thu: groupBy('THU'),
        theo_danh_muc_chi: groupBy('CHI'),
      },
    };
  }

  if (path === '/api/transactions' && method === 'POST') {
    const amount = Number(body.so_tien);
    if (!body.tieu_de || !Number.isFinite(amount) || amount <= 0) throw new Error('Vui lòng nhập nội dung và số tiền lớn hơn 0.');
    const loai = body.loai === 'CHI' ? 'CHI' : 'THU';
    const catId = ensureCategory(loai, body.custom_category_name, body.danh_muc_id);
    const nextId = db.transactions.reduce((m, i) => Math.max(m, i.id), 0) + 1;
    const item = { id: nextId, nguoi_dung_id: uid, loai, danh_muc_id: catId, vi_tien_id: Number(body.vi_tien_id) || 1, tieu_de: body.tieu_de.trim(), so_tien: amount, ngay_giao_dich: body.ngay_giao_dich, ghi_chu: (body.ghi_chu || '').trim() };
    db.transactions.push(item);
    saveLocalDb(db);
    return { message: 'Đã lưu giao dịch thành công.', item };
  }

  const idMatch = path.match(/^\/api\/transactions\/(\d+)$/);
  if (idMatch && method === 'PUT') {
    const id = Number(idMatch[1]);
    const idx = db.transactions.findIndex((i) => i.id === id);
    if (idx === -1) throw new Error('Không tìm thấy giao dịch.');
    const loai = body.loai === 'CHI' ? 'CHI' : 'THU';
    const catId = ensureCategory(loai, body.custom_category_name, body.danh_muc_id);
    db.transactions[idx] = { ...db.transactions[idx], ...body, loai, danh_muc_id: catId, so_tien: Number(body.so_tien), vi_tien_id: Number(body.vi_tien_id) || 1 };
    saveLocalDb(db);
    return { message: 'Đã cập nhật giao dịch.', item: db.transactions[idx] };
  }

  if (idMatch && method === 'DELETE') {
    db.transactions = db.transactions.filter((i) => i.id !== Number(idMatch[1]));
    saveLocalDb(db);
    return { message: 'Đã xóa giao dịch.' };
  }

  throw new Error('Yêu cầu không hợp lệ.');
}
