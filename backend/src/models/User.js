const { readStore, writeStore } = require('../config/db');

const User = {
  findByUsername(username) {
    const store = readStore();
    return store.nguoi_dung.find(
      (u) => u.ten_dang_nhap.toLowerCase() === String(username || '').trim().toLowerCase()
    );
  },
  findById(id) {
    const store = readStore();
    return store.nguoi_dung.find((u) => u.id === Number(id));
  },
  create({ ho_ten, ten_dang_nhap, email, mat_khau, muc_tieu_thang = 25000000 }) {
    const store = readStore();
    const nextId = store.nguoi_dung.reduce((m, u) => Math.max(m, u.id), 0) + 1;
    const newUser = {
      id: nextId,
      ho_ten: ho_ten.trim(),
      ten_dang_nhap: ten_dang_nhap.trim(),
      email: email.trim(),
      mat_khau,
      muc_tieu_thang: Number(muc_tieu_thang) || 25000000,
    };
    store.nguoi_dung.push(newUser);
    writeStore(store);
    return newUser;
  },
};

module.exports = User;
