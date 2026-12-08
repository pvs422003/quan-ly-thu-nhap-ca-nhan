const Transaction = require('../models/Transaction');
const Category = require('../models/Category');

function getCurrentWeekRange() {
  const now = new Date();
  const day = now.getDay(); // 0 = CN, 1 = T2 ...
  const diffToMon = day === 0 ? -6 : 1 - day;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon);
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
  const toISO = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return { start: toISO(monday), end: toISO(sunday) };
}

function getCurrentMonthPrefix() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function aggregateByCategory(items, loai) {
  const map = {};
  for (const item of items) {
    if (item.loai !== loai) continue;
    if (!map[item.ten_danh_muc]) {
      map[item.ten_danh_muc] = { ten_danh_muc: item.ten_danh_muc, mau_sac: item.mau_sac, tong_tien: 0 };
    }
    map[item.ten_danh_muc].tong_tien += Number(item.so_tien);
  }
  return Object.values(map).sort((a, b) => b.tong_tien - a.tong_tien);
}

function listTransactions(userId, query) {
  const allItems = Transaction.findAllByUser(userId);
  const filteredItems = Transaction.findFiltered(userId, query);

  const week = getCurrentWeekRange();
  const monthPrefix = getCurrentMonthPrefix();

  let thuTuan = 0, thuThang = 0, chiTuan = 0, chiThang = 0;
  for (const item of allItems) {
    const amt = Number(item.so_tien);
    const d = item.ngay_giao_dich;
    const inWeek = d >= week.start && d <= week.end;
    const inMonth = d.startsWith(monthPrefix);
    if (item.loai === 'THU') {
      if (inWeek) thuTuan += amt;
      if (inMonth) thuThang += amt;
    } else {
      if (inWeek) chiTuan += amt;
      if (inMonth) chiThang += amt;
    }
  }

  const tongThuLoc = filteredItems.filter((i) => i.loai === 'THU').reduce((s, i) => s + Number(i.so_tien), 0);
  const tongChiLoc = filteredItems.filter((i) => i.loai === 'CHI').reduce((s, i) => s + Number(i.so_tien), 0);

  return {
    status: 200,
    data: {
      items: filteredItems,
      summary: {
        thu_tuan_nay: thuTuan,
        thu_thang_nay: thuThang,
        chi_tuan_nay: chiTuan,
        chi_thang_nay: chiThang,
        so_du_tuan_nay: thuTuan - chiTuan,
        so_du_thang_nay: thuThang - chiThang,
        tong_thu_loc: tongThuLoc,
        tong_chi_loc: tongChiLoc,
        so_giao_dich: filteredItems.length,
        tuan_hien_tai: `${week.start} → ${week.end}`,
        thang_hien_tai: monthPrefix,
        theo_danh_muc_thu: aggregateByCategory(filteredItems, 'THU'),
        theo_danh_muc_chi: aggregateByCategory(filteredItems, 'CHI'),
      },
    },
  };
}

function resolveCategoryId(userId, body) {
  const loai = body.loai === 'CHI' ? 'CHI' : 'THU';
  if (body.custom_category_name && String(body.custom_category_name).trim()) {
    const cat = Category.findOrCreateCustom(userId, loai, body.custom_category_name);
    return cat.id;
  }
  return body.danh_muc_id ? Number(body.danh_muc_id) : null;
}

function createTransaction(userId, body) {
  const { tieu_de, so_tien, loai, vi_tien_id, ngay_giao_dich, ghi_chu } = body || {};
  if (!tieu_de || !String(tieu_de).trim()) {
    return { status: 400, data: { message: 'Tiêu đề giao dịch không được để trống.' } };
  }
  const amount = Number(so_tien);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { status: 400, data: { message: 'Số tiền phải là số dương lớn hơn 0.' } };
  }
  const danhMucId = resolveCategoryId(userId, body);
  if (!danhMucId || !ngay_giao_dich) {
    return { status: 400, data: { message: 'Vui lòng chọn/nhập danh mục và ngày giao dịch.' } };
  }
  const created = Transaction.create({
    nguoi_dung_id: userId,
    danh_muc_id: danhMucId,
    vi_tien_id,
    loai: loai === 'CHI' ? 'CHI' : 'THU',
    tieu_de,
    so_tien: amount,
    ngay_giao_dich,
    ghi_chu,
  });
  return { status: 201, data: { message: 'Đã lưu giao dịch thành công.', item: created } };
}

function updateTransaction(id, userId, body) {
  if (body.so_tien !== undefined) {
    const amount = Number(body.so_tien);
    if (!Number.isFinite(amount) || amount <= 0) {
      return { status: 400, data: { message: 'Số tiền phải lớn hơn 0.' } };
    }
  }
  const danhMucId = resolveCategoryId(userId, body);
  const updated = Transaction.update(id, userId, {
    ...body,
    ...(danhMucId ? { danh_muc_id: danhMucId } : {}),
  });
  if (!updated) return { status: 404, data: { message: 'Không tìm thấy giao dịch.' } };
  return { status: 200, data: { message: 'Đã cập nhật giao dịch.', item: updated } };
}

function deleteTransaction(id, userId) {
  const ok = Transaction.remove(id, userId);
  if (!ok) return { status: 404, data: { message: 'Không tìm thấy giao dịch để xóa.' } };
  return { status: 200, data: { message: 'Đã xóa giao dịch.' } };
}

module.exports = { listTransactions, createTransaction, updateTransaction, deleteTransaction };
