document.addEventListener('DOMContentLoaded', () => {
  if (getCurrentUser()) {
    window.location.href = 'dashboard.html';
    return;
  }

  const form = document.getElementById('loginForm');
  const alertBox = document.getElementById('authAlert');

  function showError(msg) {
    alertBox.textContent = msg;
    alertBox.classList.add('show');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    alertBox.classList.remove('show');

    const ten_dang_nhap = document.getElementById('username').value.trim();
    const mat_khau = document.getElementById('password').value;

    if (!ten_dang_nhap || !mat_khau) {
      showError('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
      return;
    }

    try {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ ten_dang_nhap, mat_khau }),
      });
      localStorage.setItem('qltn_current_user', JSON.stringify(res.user));
      window.location.href = 'dashboard.html';
    } catch (err) {
      showError(err.message || 'Đăng nhập thất bại.');
    }
  });
});
