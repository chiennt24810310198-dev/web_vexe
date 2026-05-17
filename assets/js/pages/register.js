/**
 * FILE: register.js
 * CHỨC NĂNG: Xử lý đăng ký đa bước (Multi-step) và kiểm tra dữ liệu
 */

document.addEventListener('DOMContentLoaded', function () {
    // --- KHAI BÁO CÁC PHẦN TỬ ---
    const step1 = document.getElementById('step1');
    const step2 = document.getElementById('step2');
    const step3 = document.getElementById('step3');

    // --- 1. CHUYỂN BƯỚC: TỪ BƯỚC 1 SANG BƯỚC 2 ---
    window.goStep2 = function () {
    // --- PHẦN SỬA LỖI: Reset tất cả thông báo lỗi và viền đỏ trước khi kiểm tra ---
    const allErrors = document.querySelectorAll('.error-msg');
    allErrors.forEach(err => err.style.display = 'none');
    
    const allInputs = document.querySelectorAll('input');
    allInputs.forEach(input => input.classList.remove('error'));
    // --------------------------------------------------------------------------

    const lastName = document.getElementById('lastName').value.trim();
    const firstName = document.getElementById('firstName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();

    let isValid = true;

    // Kiểm tra từng mục
    if (!lastName) { showErr('errLastName', 'lastName'); isValid = false; }
    if (!firstName) { showErr('errFirstName', 'firstName'); isValid = false; }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) { showErr('errEmail', 'email'); isValid = false; }
    
    const phoneRegex = /^(0[3|5|7|8|9])+([0-9]{8})$/;
    if (!phoneRegex.test(phone)) { showErr('errPhone', 'phone'); isValid = false; }

    if (isValid) {
        document.getElementById('step1').style.display = 'none';
        document.getElementById('step2').style.display = 'block';
        updateStepBar(2);
    }
};

    // --- 2. QUAY LẠI BƯỚC 1 ---
    window.goBack = function () {
        step2.style.display = 'none';
        step1.style.display = 'block';
        updateStepBar(1);
    };

    // --- 3. KIỂM TRA ĐỘ MẠNH MẬT KHẨU (Real-time) ---
    window.checkStrength = function (val) {
        const bar = document.getElementById('strengthFill');
        const label = document.getElementById('strengthLabel');
        let score = 0;

        if (val.length >= 8) score++;
        if (/[A-Z]/.test(val)) score++;
        if (/[0-9]/.test(val)) score++;
        if (/[^A-Za-z0-9]/.test(val)) score++;

        const colors = ['#e5e7eb', '#ef4444', '#f59e0b', '#22c55e', '#10b981'];
        const texts = ['Yếu', 'Yếu', 'Trung bình', 'Mạnh', 'Rất mạnh'];

        bar.style.width = (score * 25) + '%';
        bar.style.background = colors[score];
        label.innerText = texts[score];
        label.style.color = colors[score];
    };

    // --- 4. HOÀN TẤT ĐĂNG KÝ (BƯỚC 3) ---
    window.goStep3 = function () {
    // Reset lỗi cũ của bước 2
    document.getElementById('errPwd').style.display = 'none';
    document.getElementById('errConfirm').style.display = 'none';
    document.getElementById('errTerms').style.display = 'none';
    document.getElementById('password').classList.remove('error');
    document.getElementById('confirmPwd').classList.remove('error');

    const pwd = document.getElementById('password').value;
    const confirm = document.getElementById('confirmPwd').value;
    const terms = document.getElementById('terms').checked;

    let isValid = true;

    if (pwd.length < 8 || !/[0-9]/.test(pwd)) { showErr('errPwd', 'password'); isValid = false; }
    if (pwd !== confirm) { showErr('errConfirm', 'confirmPwd'); isValid = false; }
    if (!terms) { document.getElementById('errTerms').style.display = 'block'; isValid = false; }

    if (isValid) {
        document.getElementById('step2').style.display = 'none';
        document.getElementById('step3').style.display = 'block';
        updateStepBar(3);
    }
};

    // --- HÀM PHỤ TRỢ ---
    function showErr(id, inputId) {
        document.getElementById(id).style.display = 'block';
        if (inputId) document.getElementById(inputId).classList.add('error');
    }

    function updateStepBar(step) {
        // Reset
        for (let i = 1; i <= 3; i++) {
            document.getElementById('s' + i).className = 'step inactive';
            if (document.getElementById('l' + i)) document.getElementById('l' + i).className = 'step-line';
        }
        // Active
        for (let i = 1; i < step; i++) {
            document.getElementById('s' + i).className = 'step done';
            if (document.getElementById('l' + i)) document.getElementById('l' + i).className = 'step-line done';
        }
        document.getElementById('s' + step).className = 'step active';
    }

   /**
 * Hàm hiện/ẩn mật khẩu bằng checkbox
 * @param {string} inputId - ID của ô input mật khẩu (password hoặc confirmPwd)
 * @param {string} checkboxId - ID của ô checkbox tương ứng
 */
window.toggleShowPwd = function (inputId, checkboxId) {
    const pwdInput = document.getElementById(inputId);
    const checkbox = document.getElementById(checkboxId);
    
    // Nếu checkbox được tích, đổi type sang text, ngược lại về password
    if (checkbox.checked) {
        pwdInput.type = 'text';
    } else {
        pwdInput.type = 'password';
    }
};
});