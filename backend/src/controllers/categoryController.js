const Category = require('../models/Category');

function getCategories(userId, query) {
  return { status: 200, data: Category.findByUser(userId, query?.loai) };
}

function createCategory(userId, body) {
  const { loai, ten_danh_muc } = body || {};
  if (!['THU', 'CHI'].includes(loai)) {
    return { status: 400, data: { message: 'Loại danh mục phải là THU hoặc CHI.' } };
  }
  if (!ten_danh_muc || !String(ten_danh_muc).trim()) {
    return { status: 400, data: { message: 'Vui lòng nhập tên danh mục mới.' } };
  }
  const created = Category.findOrCreateCustom(userId, loai, ten_danh_muc);
  return { status: 201, data: { message: 'Đã thêm danh mục mới.', category: created } };
}

function getWallets(userId) {
  return { status: 200, data: Category.findWalletsByUser(userId) };
}

module.exports = { getCategories, createCategory, getWallets };
