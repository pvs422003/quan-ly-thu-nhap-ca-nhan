-- =====================================================================
-- CƠ SỞ DỮ LIỆU: HỆ THỐNG QUẢN LÝ THU NHẬP & CHI TIÊU CÁ NHÂN
-- Hệ quản trị CSDL: MySQL 8.0+ (tương thích phpMyAdmin / MySQL Workbench)
-- =====================================================================

DROP DATABASE IF EXISTS quan_ly_thu_nhap;
CREATE DATABASE quan_ly_thu_nhap
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE quan_ly_thu_nhap;

-- 1. Bảng Người dùng (nguoi_dung)
CREATE TABLE nguoi_dung (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ho_ten VARCHAR(100) NOT NULL,
    ten_dang_nhap VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(120) NOT NULL UNIQUE,
    mat_khau VARCHAR(255) NOT NULL,
    muc_tieu_thang DECIMAL(15, 2) NOT NULL DEFAULT 25000000.00,
    ngay_tao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Bảng Danh mục Thu / Chi (hỗ trợ danh mục mặc định & người dùng tự nhập)
CREATE TABLE danh_muc (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nguoi_dung_id INT DEFAULT NULL,
    loai ENUM('THU', 'CHI') NOT NULL,
    ten_danh_muc VARCHAR(80) NOT NULL,
    mo_ta VARCHAR(255) DEFAULT NULL,
    mau_sac VARCHAR(20) NOT NULL DEFAULT '#0F766E',
    CONSTRAINT fk_danhmuc_nguoidung
        FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung(id)
        ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3. Bảng Ví tiền / Tài khoản (vi_tien)
CREATE TABLE vi_tien (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nguoi_dung_id INT NOT NULL,
    ten_vi VARCHAR(80) NOT NULL,
    loai_vi ENUM('TIEN_MAT', 'NGAN_HANG', 'VI_DIEN_TU') NOT NULL DEFAULT 'NGAN_HANG',
    so_du_ban_dau DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    ngay_tao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_vitien_nguoidung
        FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung(id)
        ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. Bảng Giao dịch Thu / Chi (giao_dich)
CREATE TABLE giao_dich (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nguoi_dung_id INT NOT NULL,
    danh_muc_id INT NOT NULL,
    vi_tien_id INT DEFAULT NULL,
    loai ENUM('THU', 'CHI') NOT NULL,
    tieu_de VARCHAR(150) NOT NULL,
    so_tien DECIMAL(15, 2) NOT NULL,
    ngay_giao_dich DATE NOT NULL,
    ghi_chu TEXT DEFAULT NULL,
    ngay_tao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_so_tien_duong CHECK (so_tien > 0),
    CONSTRAINT fk_giaodich_nguoidung
        FOREIGN KEY (nguoi_dung_id) REFERENCES nguoi_dung(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_giaodich_danhmuc
        FOREIGN KEY (danh_muc_id) REFERENCES danh_muc(id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_giaodich_vitien
        FOREIGN KEY (vi_tien_id) REFERENCES vi_tien(id)
        ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_giaodich_user_date ON giao_dich (nguoi_dung_id, ngay_giao_dich);
CREATE INDEX idx_giaodich_loai ON giao_dich (loai, danh_muc_id);

-- =====================================================================
-- DỮ LIỆU MẪU (SEED DATA) ĐỂ KIỂM THỬ
-- =====================================================================

INSERT INTO nguoi_dung (ho_ten, ten_dang_nhap, email, mat_khau, muc_tieu_thang) VALUES
('Nguyễn Văn An', 'an', 'an.nguyen@example.com', '123456', 25000000.00),
('Trần Thị Bình', 'binh', 'binh.tran@example.com', '123456', 18000000.00);

INSERT INTO danh_muc (nguoi_dung_id, loai, ten_danh_muc, mo_ta, mau_sac) VALUES
(NULL, 'THU', 'Lương chính', 'Tiền lương hàng tháng từ công ty', '#1D4ED8'),
(NULL, 'THU', 'Freelance', 'Thu nhập từ dự án ngoài, thiết kế, lập trình', '#0F766E'),
(NULL, 'THU', 'Thưởng & Hoa hồng', 'Thưởng KPI, hoa hồng bán hàng', '#D97706'),
(NULL, 'THU', 'Đầu tư & Cổ tức', 'Lãi tiết kiệm, cổ tức chứng khoán', '#7C3AED'),
(NULL, 'THU', 'Thu nhập khác', 'Quà tặng, hoàn tiền, nguồn thu khác', '#475569'),
(NULL, 'CHI', 'Ăn uống', 'Cơm trưa, cà phê, thực phẩm hàng ngày', '#DC2626'),
(NULL, 'CHI', 'Nhà ở & Điện nước', 'Tiền thuê nhà, điện, nước, internet', '#EA580C'),
(NULL, 'CHI', 'Đi lại & Xăng xe', 'Đổ xăng, gửi xe, taxi/Grab', '#CA8A04'),
(NULL, 'CHI', 'Mua sắm', 'Quần áo, đồ gia dụng, thiết bị cá nhân', '#DB2777'),
(NULL, 'CHI', 'Học tập & Giải trí', 'Sách, khóa học, xem phim, du lịch', '#9333EA'),
(NULL, 'CHI', 'Chi tiêu khác', 'Các khoản chi phát sinh khác', '#64748B');

INSERT INTO vi_tien (nguoi_dung_id, ten_vi, loai_vi, so_du_ban_dau) VALUES
(1, 'Tài khoản Vietcombank', 'NGAN_HANG', 12000000.00),
(1, 'Ví điện tử MoMo', 'VI_DIEN_TU', 1500000.00),
(1, 'Tiền mặt', 'TIEN_MAT', 2000000.00);

INSERT INTO giao_dich (nguoi_dung_id, danh_muc_id, vi_tien_id, loai, tieu_de, so_tien, ngay_giao_dich, ghi_chu) VALUES
(1, 1, 1, 'THU', 'Lương tháng 12/2026', 15500000.00, '2026-12-01', 'Lương cứng chuyển khoản đầu tháng'),
(1, 2, 2, 'THU', 'Thiết kế giao diện Landing Page', 2800000.00, '2026-12-01', 'Thanh toán dự án Freelance'),
(1, 6, 3, 'CHI', 'Ăn sáng & cà phê đầu tuần', 85000.00, '2026-12-01', 'Quán gần công ty'),
(1, 7, 1, 'CHI', 'Thanh toán tiền phòng & điện nước', 4200000.00, '2026-12-01', 'Chuyển khoản chủ nhà tháng 12'),
(1, 8, 2, 'CHI', 'Đổ xăng & gửi xe tuần này', 150000.00, '2026-11-30', 'Thanh toán qua MoMo'),
(1, 3, 1, 'THU', 'Thưởng hoàn thành Sprint Q4', 2500000.00, '2026-11-25', 'Đạt 100% KPI nhóm'),
(1, 9, 2, 'CHI', 'Mua tai nghe làm việc', 890000.00, '2026-11-24', 'Đặt hàng online'),
(1, 10, 1, 'CHI', 'Gia hạn khóa học lập trình Web', 450000.00, '2026-11-20', 'Học bổ sung JavaScript');
