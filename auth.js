(() => {
    const usersStorageKey = "techcare-users";
    const sessionStorageKey = "techcare-session";
    const allowedReturnPages = new Set([
        "index.html",
        "dich-vu.html",
        "bang-gia.html",
        "cho-thue.html",
        "xay-dung-cau-hinh.html",
        "phu-kien.html",
        "dat-dich-vu.html"
    ]);

    function readUsers() {
        const savedUsers = localStorage.getItem(usersStorageKey);
        if (!savedUsers) {
            return [];
        }

        const users = JSON.parse(savedUsers);
        if (!Array.isArray(users) || !users.every((user) =>
            user &&
            typeof user.name === "string" &&
            typeof user.email === "string" &&
            typeof user.salt === "string" &&
            typeof user.passwordHash === "string"
        )) {
            throw new Error("Dữ liệu tài khoản không hợp lệ. Hãy xóa dữ liệu TechCare trong trình duyệt và đăng ký lại.");
        }

        return users;
    }

    function getCurrentUser() {
        const savedSession = localStorage.getItem(sessionStorageKey);
        if (!savedSession) {
            return null;
        }

        const user = JSON.parse(savedSession);
        if (!user || typeof user.name !== "string" || typeof user.email !== "string") {
            throw new Error("Phiên đăng nhập không hợp lệ. Hãy đăng nhập lại.");
        }

        return user;
    }

    function requireWebCrypto() {
        if (!window.crypto || !window.crypto.subtle || !window.crypto.getRandomValues) {
            throw new Error("Trình duyệt chưa hỗ trợ bảo vệ mật khẩu. Hãy mở trang bằng localhost hoặc HTTPS.");
        }
    }

    function toBase64(bytes) {
        return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
    }

    async function hashPassword(password, salt) {
        requireWebCrypto();
        const saltBytes = salt ? Uint8Array.from(atob(salt), (character) => character.charCodeAt(0)) : window.crypto.getRandomValues(new Uint8Array(16));
        const key = await window.crypto.subtle.importKey(
            "raw",
            new TextEncoder().encode(password),
            "PBKDF2",
            false,
            ["deriveBits"]
        );
        const hash = await window.crypto.subtle.deriveBits(
            { name: "PBKDF2", salt: saltBytes, iterations: 120000, hash: "SHA-256" },
            key,
            256
        );

        return {
            salt: salt || toBase64(saltBytes),
            passwordHash: toBase64(new Uint8Array(hash))
        };
    }

    function getReturnUrl() {
        const next = new URLSearchParams(window.location.search).get("next");
        if (!next) {
            return "index.html";
        }

        try {
            const target = new URL(next, window.location.href);
            const pageName = target.pathname.split("/").pop();
            if (target.origin === window.location.origin && allowedReturnPages.has(pageName)) {
                if (target.protocol === "file:") {
                    return target.href;
                }
                return `${target.pathname}${target.search}${target.hash}`;
            }
        } catch (error) {
            console.error("Không thể đọc trang cần quay lại sau khi đăng nhập.", error);
        }

        return "index.html";
    }

    function getLoginUrl(reason) {
        const returnTo = window.location.href;
        const query = new URLSearchParams({ next: returnTo });
        if (reason) {
            query.set("reason", reason);
        }
        return `dang-nhap.html?${query.toString()}`;
    }

    function addReturnUrlToAccountLinks() {
        const params = new URLSearchParams(window.location.search);
        const next = params.get("next");
        if (!next) {
            return;
        }

        ["a[href='dang-nhap.html']", "a[href='dang-ky.html']"].forEach((selector) => {
            const link = document.querySelector(selector);
            if (link) {
                link.href = `${link.getAttribute("href")}?${new URLSearchParams({ next }).toString()}`;
            }
        });
    }

    async function register(name, email, password) {
        const normalizedEmail = email.trim().toLowerCase();
        if (!name.trim() || password.length < 8) {
            throw new Error("Nhập họ tên và mật khẩu có ít nhất 8 ký tự.");
        }

        const users = readUsers();
        if (users.some((user) => user.email === normalizedEmail)) {
            throw new Error("Email này đã được đăng ký.");
        }

        const credentials = await hashPassword(password);
        const user = {
            name: name.trim(),
            email: normalizedEmail,
            ...credentials
        };
        users.push(user);
        localStorage.setItem(usersStorageKey, JSON.stringify(users));
        localStorage.setItem(sessionStorageKey, JSON.stringify({ name: user.name, email: user.email }));
    }

    async function login(email, password) {
        const normalizedEmail = email.trim().toLowerCase();
        const user = readUsers().find((account) => account.email === normalizedEmail);
        if (!user) {
            throw new Error("Email hoặc mật khẩu chưa chính xác.");
        }

        const credentials = await hashPassword(password, user.salt);
        if (credentials.passwordHash !== user.passwordHash) {
            throw new Error("Email hoặc mật khẩu chưa chính xác.");
        }

        localStorage.setItem(sessionStorageKey, JSON.stringify({ name: user.name, email: user.email }));
    }

    function showMessage(message, kind) {
        const status = document.querySelector("#auth-message");
        status.textContent = message;
        status.dataset.kind = kind;
    }

    const currentUser = getCurrentUser();
    addReturnUrlToAccountLinks();
    const nav = document.querySelector("nav");
    if (nav) {
        if (currentUser) {
            const greeting = document.createElement("span");
            greeting.className = "account-greeting";
            greeting.textContent = `Xin chào, ${currentUser.name}`;

            const logoutButton = document.createElement("button");
            logoutButton.className = "account-logout-button";
            logoutButton.type = "button";
            logoutButton.textContent = "Đăng xuất";
            logoutButton.addEventListener("click", () => {
                localStorage.removeItem(sessionStorageKey);
                window.location.href = "index.html";
            });

            nav.append(greeting, logoutButton);
        } else {
            const accountLink = document.createElement("a");
            accountLink.className = "nav-account-link";
            accountLink.href = getLoginUrl();
            accountLink.textContent = "Đăng nhập / Đăng ký";
            nav.append(accountLink);
        }
    }

    const loginForm = document.querySelector("#login-form");
    if (loginForm) {
        const reason = new URLSearchParams(window.location.search).get("reason");
        if (reason === "cart") {
            showMessage("Vui lòng đăng nhập để sử dụng giỏ hàng.", "info");
        }

        loginForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            const submitButton = loginForm.querySelector("button[type='submit']");
            submitButton.disabled = true;

            try {
                await login(loginForm.elements.email.value, loginForm.elements.password.value);
                window.location.href = getReturnUrl();
            } catch (error) {
                showMessage(error instanceof Error ? error.message : "Đăng nhập không thành công.", "error");
            } finally {
                submitButton.disabled = false;
            }
        });
    }

    const registerForm = document.querySelector("#register-form");
    if (registerForm) {
        registerForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            const submitButton = registerForm.querySelector("button[type='submit']");
            submitButton.disabled = true;

            try {
                if (registerForm.elements.password.value !== registerForm.elements.confirmPassword.value) {
                    throw new Error("Mật khẩu xác nhận chưa khớp.");
                }

                await register(
                    registerForm.elements.name.value,
                    registerForm.elements.email.value,
                    registerForm.elements.password.value
                );
                window.location.href = getReturnUrl();
            } catch (error) {
                showMessage(error instanceof Error ? error.message : "Không thể tạo tài khoản.", "error");
            } finally {
                submitButton.disabled = false;
            }
        });
    }

    window.TechCareAuth = {
        getCurrentUser,
        getLoginUrl
    };
})();
