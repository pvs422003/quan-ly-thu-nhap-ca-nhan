const { readStore, writeStore } = require('../config/db');

const Transaction = {
  findAllByUser(userId) {
    const store = readStore();
    const categories = new Map(store.danh_muc.map((c) => [c.id, c]));
    const wallets = new Map(store.vi_tien.map((w) => [w.id, w]));

    return store.giao_dich
      .filter((item) => item.nguoi_dung_id === Number(userId))
      .map((item) => ({
        ...item,
        ten_danh_muc: categories.get(item.danh_muc_id)?.ten_danh_muc || 'Khác',
        mau_sac: categories.get(item.danh_muc_id)?.mau_sac || '#475569',
        ten_vi: wallets.get(item.vi_tien_id)?.ten_vi || 'Chưa chọn ví',
      }))
      .sort((a, b) => b.ngay_giao_dich.localeCompare(a.ngay_giao_dich) || b.id - a.id);
  },

  findFiltered(userId, { type, month, categoryId, keyword } = {}) {
    return this.findAllByUser(userId)
      .filter((item) => !type || item.loai === type)
      .filter((item) => !month || item.ngay_giao_dich.startsWith(month))
      .filter((item) => !categoryId || item.danh_muc_id === Number(categoryId))
      .filter((item) => {
        if (!keyword) return true;
        const kw = keyword.toLowerCase();
        return (
          item.tieu_de.toLowerCase().includes(kw) ||
          (item.ghi_chu || '').toLowerCase().includes(kw) ||
          item.ten_danh_muc.toLowerCase().includes(kw)
        );
      });
  },

  create(payload) {
    const store = readStore();
    const nextId = store.giao_dich.reduce((m, i) => Math.max(m, i.id), 0) + 1;
    const record = {
      id: nextId,
      nguoi_dung_id: Number(payload.nguoi_dung_id),
      danh_muc_id: Number(payload.danh_muc_id),
      vi_tien_id: payload.vi_tien_id ? Number(payload.vi_tien_id) : null,
      loai: payload.loai === 'CHI' ? 'CHI' : 'THU',
      tieu_de: String(payload.tieu_de).trim(),
      so_tien: Number(payload.so_tien),
      ngay_giao_dich: payload.ngay_giao_dich,
      ghi_chu: String(payload.ghi_chu || '').trim(),
    };
    store.giao_dich.push(record);
    writeStore(store);
    return record;
  },

  update(id, userId, payload) {
    const store = readStore();
    const idx = store.giao_dich.findIndex(
      (i) => i.id === Number(id) && i.nguoi_dung_id === Number(userId)
    );
    if (idx === -1) return null;
    const cur = store.giao_dich[idx];
    const updated = {
      ...cur,
      loai: payload.loai ? (payload.loai === 'CHI' ? 'CHI' : 'THU') : cur.loai,
      danh_muc_id: payload.danh_muc_id ? Number(payload.danh_muc_id) : cur.danh_muc_id,
      vi_tien_id: payload.vi_tien_id !== undefined ? Number(payload.vi_tien_id) : cur.vi_tien_id,
      tieu_de: payload.tieu_de !== undefined ? String(payload.tieu_de).trim() : cur.tieu_de,
      so_tien: payload.so_tien !== undefined ? Number(payload.so_tien) : cur.so_tien,
      ngay_giao_dich: payload.ngay_giao_dich || cur.ngay_giao_dich,
      ghi_chu: payload.ghi_chu !== undefined ? String(payload.ghi_chu).trim() : cur.ghi_chu,
    };
    store.giao_dich[idx] = updated;
    writeStore(store);
    return updated;
  },

  remove(id, userId) {
    const store = readStore();
    const before = store.giao_dich.length;
    store.giao_dich = store.giao_dich.filter(
      (i) => !(i.id === Number(id) && i.nguoi_dung_id === Number(userId))
    );
    if (store.giao_dich.length === before) return false;
    writeStore(store);
    return true;
  },
};

module.exports = Transaction;
