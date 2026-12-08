const User = require('../models/User');

function login(body) {
  const { ten_dang_nhap, mat_khau } = body || {};
  if (!ten_dang_nhap || !mat_khau) {
    return { status: 400, data: { message: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.' } };
  }
  const user = User.findByUsername(ten_dang_nhap);
  if (!user || user.mat_khau !== mat_khau) {
    return { status: 401, data: { message: 'Sai tên đăng nhập hoặc mật khẩu.' } };
  }
  const { mat_khau: _, ...safeUser } = user;
  return {
    status: 200,
    data: { message: 'Đăng nhập thành công.', user: safeUser, token: `session-user-${user.id}` },
  };
}

function register(body) {
  const { ho_ten, ten_dang_nhap, email, mat_khau } = body || {};
  if (!ho_ten || !ten_dang_nhap || !email || !mat_khau) {
    return { status: 400, data: { message: 'Vui lòng điền đầy đủ thông tin đăng ký.' } };
  }
  if (User.findByUsername(ten_dang_nhap)) {
    return { status: 409, data: { message: 'Tên đăng nhập đã tồn tại.' } };
  }
  const created = User.create({ ho_ten, ten_dang_nhap, email, mat_khau });
  const { mat_khau: _, ...safeUser } = created;
  return { status: 201, data: { message: 'Đăng ký tài khoản thành công.', user: safeUser } };
}

module.exports = { login, register };
