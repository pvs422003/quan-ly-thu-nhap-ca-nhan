const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'store.json');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'quan_ly_thu_nhap',
};

function todayISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function buildSeedData() {
  return {
    nguoi_dung: [
      { id: 1, ho_ten: 'Nguyễn Văn An', ten_dang_nhap: 'an', email: 'an.nguyen@example.com', mat_khau: '123456', muc_tieu_thang: 25000000 },
      { id: 2, ho_ten: 'Trần Thị Bình', ten_dang_nhap: 'binh', email: 'binh.tran@example.com', mat_khau: '123456', muc_tieu_thang: 18000000 },
    ],
    danh_muc: [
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
    vi_tien: [
      { id: 1, nguoi_dung_id: 1, ten_vi: 'Tài khoản Vietcombank', loai_vi: 'NGAN_HANG', so_du_ban_dau: 12000000 },
      { id: 2, nguoi_dung_id: 1, ten_vi: 'Ví điện tử MoMo', loai_vi: 'VI_DIEN_TU', so_du_ban_dau: 1500000 },
      { id: 3, nguoi_dung_id: 1, ten_vi: 'Tiền mặt', loai_vi: 'TIEN_MAT', so_du_ban_dau: 2000000 },
    ],
    giao_dich: [
      { id: 1, nguoi_dung_id: 1, danh_muc_id: 1, vi_tien_id: 1, loai: 'THU', tieu_de: 'Lương tháng hiện tại', so_tien: 15500000, ngay_giao_dich: todayISO(0), ghi_chu: 'Lương cứng chuyển khoản' },
      { id: 2, nguoi_dung_id: 1, danh_muc_id: 2, vi_tien_id: 2, loai: 'THU', tieu_de: 'Thiết kế Landing Page Freelance', so_tien: 2800000, ngay_giao_dich: todayISO(0), ghi_chu: 'Khách hàng thanh toán qua MoMo' },
      { id: 3, nguoi_dung_id: 1, danh_muc_id: 6, vi_tien_id: 3, loai: 'CHI', tieu_de: 'Ăn trưa & cà phê', so_tien: 85000, ngay_giao_dich: todayISO(0), ghi_chu: 'Quán gần văn phòng' },
      { id: 4, nguoi_dung_id: 1, danh_muc_id: 7, vi_tien_id: 1, loai: 'CHI', tieu_de: 'Tiền thuê nhà & điện nước', so_tien: 4200000, ngay_giao_dich: todayISO(-1), ghi_chu: 'Thanh toán định kỳ hàng tháng' },
      { id: 5, nguoi_dung_id: 1, danh_muc_id: 8, vi_tien_id: 2, loai: 'CHI', tieu_de: 'Đổ xăng & gửi xe', so_tien: 150000, ngay_giao_dich: todayISO(-1), ghi_chu: 'Chi phí di chuyển trong tuần' },
      { id: 6, nguoi_dung_id: 1, danh_muc_id: 3, vi_tien_id: 1, loai: 'THU', tieu_de: 'Thưởng hoàn thành dự án', so_tien: 2500000, ngay_giao_dich: todayISO(-8), ghi_chu: 'Đạt 100% KPI nhóm' },
      { id: 7, nguoi_dung_id: 1, danh_muc_id: 9, vi_tien_id: 2, loai: 'CHI', tieu_de: 'Mua tai nghe làm việc', so_tien: 890000, ngay_giao_dich: todayISO(-9), ghi_chu: 'Đặt hàng online' },
    ],
  };
}

function readStore() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(buildSeedData(), null, 2), 'utf8');
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeStore(data) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

module.exports = { dbConfig, readStore, writeStore };
