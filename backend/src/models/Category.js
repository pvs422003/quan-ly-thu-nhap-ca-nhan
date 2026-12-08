const { readStore, writeStore } = require('../config/db');

const CUSTOM_COLORS = {
  THU: ['#059669', '#0284C7', '#4F46E5', '#0D9488'],
  CHI: ['#E11D48', '#D97706', '#9333EA', '#B91C1C'],
};

const Category = {
  findByUser(userId, loai) {
    const store = readStore();
    return store.danh_muc
      .filter((c) => c.nguoi_dung_id === null || c.nguoi_dung_id === Number(userId))
      .filter((c) => !loai || c.loai === loai);
  },

  findOrCreateCustom(userId, loai, tenDanhMuc) {
    const store = readStore();
    const cleanName = String(tenDanhMuc || '').trim();
    const existing = store.danh_muc.find(
      (c) =>
        c.loai === loai &&
        (c.nguoi_dung_id === null || c.nguoi_dung_id === Number(userId)) &&
        c.ten_danh_muc.toLowerCase() === cleanName.toLowerCase()
    );
    if (existing) return existing;

    const nextId = store.danh_muc.reduce((m, c) => Math.max(m, c.id), 0) + 1;
    const palette = CUSTOM_COLORS[loai] || CUSTOM_COLORS.THU;
    const created = {
      id: nextId,
      nguoi_dung_id: Number(userId),
      loai,
      ten_danh_muc: cleanName,
      mau_sac: palette[nextId % palette.length],
    };
    store.danh_muc.push(created);
    writeStore(store);
    return created;
  },

  findWalletsByUser(userId) {
    const store = readStore();
    return store.vi_tien.filter((w) => w.nguoi_dung_id === Number(userId));
  },
};

module.exports = Category;
