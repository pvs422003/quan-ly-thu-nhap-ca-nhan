const formatVND = (amount) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(amount) || 0);

const CUSTOM_CAT_VALUE = '__CUSTOM__';

let allCategories = [];
let currentItems = [];
let lastSummary = null;
let activeChartType = 'THU';

document.addEventListener('DOMContentLoaded', async () => {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = 'index.html';
    return;
  }

  document.getElementById('userGreeting').textContent = `Xin chào, ${user.ho_ten}`;
  document.getElementById('dateInput').value = new Date().toISOString().slice(0, 10);

  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('qltn_current_user');
    window.location.href = 'index.html';
  });

  await loadMasterData();
  setFormType('THU');
  await loadTransactions();
  bindEvents();
});

async function loadMasterData() {
  const [categories, wallets] = await Promise.all([
    apiRequest('/api/categories'),
    apiRequest('/api/wallets'),
  ]);
  allCategories = categories || [];

  const filterCat = document.getElementById('filterCategory');
  const prevFilter = filterCat.value;
  filterCat.innerHTML =
    '<option value="">Tất cả danh mục</option>' +
    allCategories
      .map((c) => `<option value="${c.id}">[${c.loai}] ${escapeHtml(c.ten_danh_muc)}</option>`)
      .join('');
  filterCat.value = prevFilter;

  const walletSelect = document.getElementById('walletInput');
  walletSelect.innerHTML = (wallets || [])
    .map((w) => `<option value="${w.id}">${escapeHtml(w.ten_vi)}</option>`)
    .join('');

  populateFormCategoryDropdown(document.getElementById('txType').value);
}

function populateFormCategoryDropdown(loai, selectedId = null) {
  const catSelect = document.getElementById('categoryInput');
  const filtered = allCategories.filter((c) => c.loai === loai);
  catSelect.innerHTML =
    filtered.map((c) => `<option value="${c.id}">${escapeHtml(c.ten_danh_muc)}</option>`).join('') +
    `<option value="${CUSTOM_CAT_VALUE}">+ Tự nhập danh mục ${loai === 'CHI' ? 'chi tiêu' : 'thu nhập'} mới...</option>`;

  if (selectedId) {
    catSelect.value = String(selectedId);
  }
  toggleCustomCategoryInput();
}

function toggleCustomCategoryInput() {
  const isCustom = document.getElementById('categoryInput').value === CUSTOM_CAT_VALUE;
  const box = document.getElementById('customCategoryBox');
  box.classList.toggle('show', isCustom);
  if (isCustom) {
    document.getElementById('customCategoryInput').focus();
  } else {
    document.getElementById('customCategoryInput').value = '';
  }
}

function setFormType(loai, selectedCatId = null) {
  document.getElementById('txType').value = loai;
  const isChi = loai === 'CHI';

  document.getElementById('btnTypeThu').className = `type-btn ${!isChi ? 'active-thu' : ''}`;
  document.getElementById('btnTypeChi').className = `type-btn ${isChi ? 'active-chi' : ''}`;
  document.getElementById('categoryLabel').textContent = isChi ? 'Danh mục nguồn chi *' : 'Danh mục nguồn thu *';

  const submitBtn = document.getElementById('submitBtn');
  const isEditing = Boolean(document.getElementById('txId').value);
  submitBtn.className = `btn ${isChi ? 'btn-expense' : 'btn-primary'}`;
  submitBtn.textContent = isEditing ? 'Cập nhật giao dịch' : isChi ? 'Lưu khoản chi' : 'Lưu khoản thu';

  populateFormCategoryDropdown(loai, selectedCatId);
}

async function loadTransactions() {
  const params = new URLSearchParams();
  const keyword = document.getElementById('searchInput').value.trim();
  const type = document.getElementById('filterType').value;
  const categoryId = document.getElementById('filterCategory').value;
  const month = document.getElementById('filterMonth').value;

  if (keyword) params.set('keyword', keyword);
  if (type) params.set('type', type);
  if (categoryId) params.set('categoryId', categoryId);
  if (month) params.set('month', month);

  const qs = params.toString() ? `?${params.toString()}` : '';
  const data = await apiRequest(`/api/transactions${qs}`);
  currentItems = data.items || [];
  lastSummary = data.summary;

  renderKPIs(lastSummary);
  renderChart(lastSummary);
  renderTable(currentItems);
}

function renderKPIs(summary) {
  document.getElementById('kpiThuTuan').textContent = `+${formatVND(summary.thu_tuan_nay)}`;
  document.getElementById('kpiThuThang').textContent = `+${formatVND(summary.thu_thang_nay)}`;
  document.getElementById('kpiChiTuan').textContent = `-${formatVND(summary.chi_tuan_nay)}`;
  document.getElementById('kpiChiThang').textContent = `-${formatVND(summary.chi_thang_nay)}`;

  document.getElementById('kpiWeekRange').textContent = `Tuần: ${summary.tuan_hien_tai}`;
  document.getElementById('kpiWeekRange2').textContent = `Tuần: ${summary.tuan_hien_tai}`;
  document.getElementById('kpiMonthLabel1').textContent = `Tháng: ${summary.thang_hien_tai}`;
  document.getElementById('kpiMonthLabel2').textContent = `Tháng: ${summary.thang_hien_tai}`;

  const balWeekEl = document.getElementById('balWeek');
  balWeekEl.textContent = formatVND(summary.so_du_tuan_nay);
  balWeekEl.className = summary.so_du_tuan_nay >= 0 ? 'pos' : 'neg';

  const balMonthEl = document.getElementById('balMonth');
  balMonthEl.textContent = formatVND(summary.so_du_thang_nay);
  balMonthEl.className = summary.so_du_thang_nay >= 0 ? 'pos' : 'neg';

  document.getElementById('balCount').textContent = `${summary.so_giao_dich} giao dịch`;
}

function renderChart(summary) {
  const container = document.getElementById('categoryChart');
  const list = activeChartType === 'CHI' ? summary.theo_danh_muc_chi : summary.theo_danh_muc_thu;
  if (!list || !list.length) {
    container.innerHTML = `<div class="empty-state">Chưa có dữ liệu ${activeChartType === 'CHI' ? 'chi tiêu' : 'thu nhập'}.</div>`;
    return;
  }
  const total = list.reduce((s, x) => s + Number(x.tong_tien), 0) || 1;
  container.innerHTML = list
    .map((item) => {
      const pct = Math.round((item.tong_tien / total) * 100);
      return `
        <div class="bar-row">
          <div class="bar-meta">
            <span>${escapeHtml(item.ten_danh_muc)} (${pct}%)</span>
            <span>${formatVND(item.tong_tien)}</span>
          </div>
          <div class="bar-bg">
            <div class="bar-fill" style="width: ${pct}%; background-color: ${item.mau_sac};"></div>
          </div>
        </div>
      `;
    })
    .join('');
}

function renderTable(items) {
  const tbody = document.getElementById('txTableBody');
  if (!items.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Không tìm thấy giao dịch nào phù hợp.</td></tr>';
    return;
  }

  tbody.innerHTML = items
    .map((item) => {
      const isChi = item.loai === 'CHI';
      return `
      <tr>
        <td>${item.ngay_giao_dich}</td>
        <td><span class="pill-type ${isChi ? 'pill-chi' : 'pill-thu'}">${isChi ? 'Chi' : 'Thu'}</span></td>
        <td>
          <strong>${escapeHtml(item.tieu_de)}</strong>
          ${item.ghi_chu ? `<div class="note-text">${escapeHtml(item.ghi_chu)}</div>` : ''}
        </td>
        <td><span class="badge" style="background-color: ${item.mau_sac}">${escapeHtml(item.ten_danh_muc)}</span></td>
        <td>${escapeHtml(item.ten_vi)}</td>
        <td class="text-right ${isChi ? 'amount-chi' : 'amount-thu'}">${isChi ? '-' : '+'}${formatVND(item.so_tien)}</td>
        <td>
          <div class="action-btns">
            <button class="btn btn-edit" onclick="startEdit(${item.id})">Sửa</button>
            <button class="btn btn-danger" onclick="deleteTx(${item.id})">Xóa</button>
          </div>
        </td>
      </tr>`;
    })
    .join('');
}

function escapeHtml(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function showFormAlert(message, type = 'error') {
  const box = document.getElementById('formAlert');
  box.textContent = message;
  box.className = `alert show ${type === 'success' ? 'alert-success' : 'alert-error'}`;
}

function resetForm() {
  document.getElementById('txId').value = '';
  document.getElementById('titleInput').value = '';
  document.getElementById('amountInput').value = '';
  document.getElementById('dateInput').value = new Date().toISOString().slice(0, 10);
  document.getElementById('noteInput').value = '';
  document.getElementById('customCategoryInput').value = '';
  document.getElementById('formTitle').textContent = 'Ghi nhận giao dịch mới';
  document.getElementById('cancelEditBtn').style.display = 'none';
  setFormType(document.getElementById('txType').value);
}

window.startEdit = function (id) {
  const item = currentItems.find((i) => i.id === id);
  if (!item) return;
  document.getElementById('txId').value = item.id;
  document.getElementById('titleInput').value = item.tieu_de;
  document.getElementById('amountInput').value = item.so_tien;
  document.getElementById('dateInput').value = item.ngay_giao_dich;
  document.getElementById('walletInput').value = item.vi_tien_id || '';
  document.getElementById('noteInput').value = item.ghi_chu || '';
  document.getElementById('formTitle').textContent = `Chỉnh sửa giao dịch #${item.id}`;
  document.getElementById('cancelEditBtn').style.display = 'inline-flex';
  setFormType(item.loai, item.danh_muc_id);
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.deleteTx = async function (id) {
  if (!confirm('Bạn có chắc chắn muốn xóa giao dịch này không?')) return;
  try {
    await apiRequest(`/api/transactions/${id}`, { method: 'DELETE' });
    showFormAlert('Đã xóa giao dịch thành công.', 'success');
    await loadTransactions();
  } catch (err) {
    showFormAlert(err.message, 'error');
  }
};

function bindEvents() {
  document.getElementById('btnTypeThu').addEventListener('click', () => setFormType('THU'));
  document.getElementById('btnTypeChi').addEventListener('click', () => setFormType('CHI'));
  document.getElementById('categoryInput').addEventListener('change', toggleCustomCategoryInput);

  document.getElementById('tabChartThu').addEventListener('click', () => {
    activeChartType = 'THU';
    document.getElementById('tabChartThu').classList.add('active');
    document.getElementById('tabChartChi').classList.remove('active');
    if (lastSummary) renderChart(lastSummary);
  });

  document.getElementById('tabChartChi').addEventListener('click', () => {
    activeChartType = 'CHI';
    document.getElementById('tabChartChi').classList.add('active');
    document.getElementById('tabChartThu').classList.remove('active');
    if (lastSummary) renderChart(lastSummary);
  });

  document.getElementById('txForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('txId').value;
    const catVal = document.getElementById('categoryInput').value;
    const customName = document.getElementById('customCategoryInput').value.trim();

    const payload = {
      loai: document.getElementById('txType').value,
      tieu_de: document.getElementById('titleInput').value.trim(),
      so_tien: Number(document.getElementById('amountInput').value),
      ngay_giao_dich: document.getElementById('dateInput').value,
      danh_muc_id: catVal === CUSTOM_CAT_VALUE ? null : Number(catVal),
      custom_category_name: catVal === CUSTOM_CAT_VALUE ? customName : '',
      vi_tien_id: Number(document.getElementById('walletInput').value),
      ghi_chu: document.getElementById('noteInput').value.trim(),
    };

    if (!payload.tieu_de) return showFormAlert('Vui lòng nhập nội dung giao dịch.');
    if (!Number.isFinite(payload.so_tien) || payload.so_tien <= 0) return showFormAlert('Số tiền phải là số dương lớn hơn 0.');
    if (catVal === CUSTOM_CAT_VALUE && !customName) return showFormAlert('Vui lòng nhập tên danh mục mới của bạn.');

    try {
      if (id) {
        await apiRequest(`/api/transactions/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        showFormAlert('Đã cập nhật giao dịch thành công.', 'success');
      } else {
        await apiRequest('/api/transactions', { method: 'POST', body: JSON.stringify(payload) });
        showFormAlert('Đã lưu giao dịch mới thành công.', 'success');
      }
      await loadMasterData();
      resetForm();
      await loadTransactions();
    } catch (err) {
      showFormAlert(err.message || 'Không thể lưu giao dịch.');
    }
  });

  document.getElementById('cancelEditBtn').addEventListener('click', resetForm);
  document.getElementById('searchInput').addEventListener('input', loadTransactions);
  document.getElementById('filterType').addEventListener('change', loadTransactions);
  document.getElementById('filterCategory').addEventListener('change', loadTransactions);
  document.getElementById('filterMonth').addEventListener('change', loadTransactions);
  document.getElementById('resetFilterBtn').addEventListener('click', () => {
    document.getElementById('searchInput').value = '';
    document.getElementById('filterType').value = '';
    document.getElementById('filterCategory').value = '';
    document.getElementById('filterMonth').value = '';
    loadTransactions();
  });

  document.getElementById('exportCsvBtn').addEventListener('click', () => {
    if (!currentItems.length) return showFormAlert('Không có dữ liệu để xuất CSV.');
    const headers = ['ID', 'Ngay', 'Loai', 'NoiDung', 'DanhMuc', 'Vi', 'SoTien', 'GhiChu'];
    const rows = currentItems.map((i) => [
      i.id, i.ngay_giao_dich, i.loai,
      `"${String(i.tieu_de).replace(/"/g, '""')}"`,
      `"${i.ten_danh_muc}"`, `"${i.ten_vi}"`, i.so_tien,
      `"${String(i.ghi_chu || '').replace(/"/g, '""')}"`,
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'bao-cao-thu-chi.csv';
    link.click();
  });
}
