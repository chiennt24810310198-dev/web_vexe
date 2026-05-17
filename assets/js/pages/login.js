/**
 * FILE: script.js
 * CHỨC NĂNG: Xử lý đăng nhập ưu tiên Admin, sau đó đến Số điện thoại
 */

document.addEventListener('DOMContentLoaded', function () {

    // 1. HIỆN/ẨN MẬT KHẨU
    window.toggleShowPwd = function () {
        const passwordField = document.getElementById('password');
        const checkbox = document.getElementById('showPwd');
        passwordField.type = checkbox.checked ? 'text' : 'password';
    };

    // 2. XỬ LÝ ĐĂNG NHẬP
    window.handleLogin = function (event) {
        if (event) event.preventDefault(); // Chặn reload trang

        const userField = document.getElementById('phone');
        const passField = document.getElementById('password');
        const errPhone = document.getElementById('errPhone');
        const errPassword = document.getElementById('errPassword');

        // Reset thông báo lỗi
        errPhone.style.display = "none";
        errPassword.style.display = "none";
        userField.style.borderColor = "#d1dbe8";
        passField.style.borderColor = "#d1dbe8";

        const userValue = userField.value.trim();
        const passValue = passField.value.trim();

        // --- BƯỚC 1: KIỂM TRA TRỐNG ---
        if (userValue === "") {
            errPhone.innerText = "Vui lòng nhập số điện thoại hoặc admin";
            errPhone.style.display = "block";
            userField.style.borderColor = "#e53e3e";
            return;
        }
        if (passValue === "") {
            errPassword.innerText = "Vui lòng nhập mật khẩu";
            errPassword.style.display = "block";
            passField.style.borderColor = "#e53e3e";
            return;
        }

        // --- BƯỚC 2: KIỂM TRA TÀI KHOẢN ADMIN (ƯU TIÊN) ---
        // Nếu gõ 'admin' thì bỏ qua kiểm tra số điện thoại
        if (userValue === "admin" && passValue === "123456") {
            alert("Đăng nhập Admin thành công!");
            window.location.href = "index.html";
            return;
        }

        // --- BƯỚC 3: KIỂM TRA ĐỊNH DẠNG SỐ ĐIỆN THOẠI (CHO USER THƯỜNG) ---
        const phoneRegex = /^(0[3|5|7|8|9])+([0-9]{8})$/; 
        if (!phoneRegex.test(userValue)) {
            errPhone.innerText = "Số điện thoại không đúng định dạng (10 số)";
            errPhone.style.display = "block";
            userField.style.borderColor = "#e53e3e";
            return;
        }

        // --- BƯỚC 4: KIỂM TRA TÀI KHOẢN USER MẪU ---
        if (userValue === "0983879606" && passValue === "123456") {
            alert("Đăng nhập thành công!");
            window.location.href = "index.html";
        } else {
            errPhone.innerText = "Tài khoản hoặc mật khẩu không chính xác!";
            errPhone.style.display = "block";
            userField.style.borderColor = "#e53e3e";
        }
    };
});