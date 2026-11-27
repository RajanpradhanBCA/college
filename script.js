var data = null;
var heroNo = 0;
var heroTimer = null;

fetch("Department.json")
    .then(function(response) {
        if (!response.ok) {
            throw new Error("Could not load JSON file");
        }
        return response.json();
    })
    .then(function(json) {
        data = json;
        buildHeader();
        buildNav();
        initAuth();
        buildNotices();
        buildHero();
        buildStats();
        buildAbout();
        buildDesk();
        buildVision();
        buildProgrammes();
        buildSyllabus();
        buildFaculty();
        buildExplore();
        buildLinks();
        buildContact();
        buildFooter();
        showMessages();
        countVisit();
        watchScroll();
    })
    .catch(function(error) {
        var errEl = id("errorText");
        if (errEl) {
            errEl.textContent =
                "Could not load Department.json: " + error.message +
                " (open the site through a web server, e.g. python -m http.server)";
            errEl.style.display = "block";
        }
        buildNotices();
    });

/* helpers */
function id(x) { return document.getElementById(x); }

function safe(text) {
    var d = document.createElement("div");
    d.textContent = text;
    return d.innerHTML;
}

function slug(text) { return String(text).toLowerCase().replace(/[^a-z]/g, ""); }

function initials(name) {
    var words = name.replace(/^(Dr|Mr|Ms|Mrs|Prof|Shri)\.?\s*/, "").split(" ");
    return words[0].charAt(0) + (words[1] ? words[1].charAt(0) : "");
}

/* ---------- header: brand bar ---------- */
function buildHeader() {
    if (id("nameOr") && data.uni && data.uni.or) id("nameOr").textContent = data.uni.or;
    if (id("nameEn") && data.uni && data.uni.en) id("nameEn").textContent = data.uni.en;
    if (id("nameTag") && data.uni && data.uni.tag) id("nameTag").textContent = data.uni.tag;
}

/* ---------- simplified navigation ---------- */
function buildNav() {
    if (!id("subLinks") || !data.schoolMenu) return;
    var s = "";
    for (let k = 0; k < data.schoolMenu.length; k++) {
        let item = data.schoolMenu[k];
        let isContact = item.h === "#contact";
        s += '<li><a href="' + item.h + '"' + (isContact ? ' class="nav-cta"' : '') + '>' + safe(item.t) + "</a></li>";
    }
    id("subLinks").innerHTML = s;
}


if (id("menuBtn")) {
    id("menuBtn").addEventListener("click", function() {
        var links = id("navLinksWrap") || id("subLinks");
        if (links) {
            var open = links.classList.toggle("show");
            this.setAttribute("aria-expanded", open);
        }
    });
}
if (id("subLinks")) {
    id("subLinks").addEventListener("click", function(e) {
        var a = e.target.closest("a");
        if (a) {
            if (id("navLinksWrap")) id("navLinksWrap").classList.remove("show");
            id("subLinks").classList.remove("show");
            if (id("menuBtn")) {
                id("menuBtn").setAttribute("aria-expanded", "false");
            }
        }
    });
}

/* ---------- Authentication (Login / Register for Student & Professor) ---------- */
function initAuth() {
    var modal = id("authModal");
    var loginBtn = id("loginBtn");
    var registerBtn = id("registerBtn");
    var logoutBtn = id("logoutBtn");
    var closeBtn = id("modalClose");
    var tabLogin = id("tabLogin");
    var tabRegister = id("tabRegister");
    var formLogin = id("formLogin");
    var formRegister = id("formRegister");
    var roleRadios = document.querySelectorAll('input[name="authRole"]');
    var statusBox = id("authStatus");

    // Pre-seed demo users in localStorage if not present
    try {
        var raw = localStorage.getItem("outr_users");
        if (!raw) {
            var defaultUsers = [
                {
                    role: "student",
                    id: "23MCA01",
                    email: "rahul@outr.ac.in",
                    name: "Rahul Mohanty",
                    program: "MCA",
                    pass: "student123"
                },
                {
                    role: "professor",
                    id: "prof@outr.ac.in",
                    facultyId: "FAC-CS-01",
                    email: "prof@outr.ac.in",
                    name: "Dr. Ranjan Kumar Dash",
                    designation: "Professor & Head",
                    pass: "prof123"
                }
            ];
            localStorage.setItem("outr_users", JSON.stringify(defaultUsers));
        }
    } catch (e) {}

    function showStatus(msg, isSuccess) {
        if (!statusBox) return;
        statusBox.textContent = msg;
        statusBox.className = "auth-status " + (isSuccess ? "success" : "error");
        statusBox.style.display = "block";
    }

    function clearStatus() {
        if (statusBox) {
            statusBox.textContent = "";
            statusBox.style.display = "none";
        }
    }

    function getSelectedRole() {
        var checked = document.querySelector('input[name="authRole"]:checked');
        return checked ? checked.value : "student";
    }

    function updateRoleUI(role) {
        var cardStudent = id("roleCardStudent");
        var cardProf = id("roleCardProfessor");
        if (cardStudent) cardStudent.classList.toggle("active", role === "student");
        if (cardProf) cardProf.classList.toggle("active", role === "professor");

        var lblId = id("lblLoginId");
        var inpId = id("loginId");
        var btnLogin = id("btnLoginSubmit");
        var btnRegister = id("btnRegisterSubmit");
        var studentFields = id("studentFields");
        var professorFields = id("professorFields");

        if (role === "student") {
            if (lblId) lblId.textContent = "Student Roll No / Registration No";
            if (inpId) inpId.placeholder = "e.g. 23MCA01";
            if (btnLogin) btnLogin.textContent = "Login as Student";
            if (btnRegister) btnRegister.textContent = "Register as Student";
            if (studentFields) studentFields.style.display = "block";
            if (professorFields) professorFields.style.display = "none";
        } else {
            if (lblId) lblId.textContent = "Faculty ID / University Email";
            if (inpId) inpId.placeholder = "e.g. prof@outr.ac.in";
            if (btnLogin) btnLogin.textContent = "Login as Professor";
            if (btnRegister) btnRegister.textContent = "Register as Professor";
            if (studentFields) studentFields.style.display = "none";
            if (professorFields) professorFields.style.display = "block";
        }
    }

    function switchTab(mode) {
        clearStatus();
        var isLogin = mode === "login";
        if (tabLogin) tabLogin.classList.toggle("active", isLogin);
        if (tabRegister) tabRegister.classList.toggle("active", !isLogin);
        if (formLogin) formLogin.style.display = isLogin ? "block" : "none";
        if (formRegister) formRegister.style.display = isLogin ? "none" : "block";
        var currentRole = getSelectedRole();
        updateRoleUI(currentRole);
    }

    function openModal(mode) {
        if (!modal) return;
        switchTab(mode);
        modal.classList.add("open");
        modal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
    }

    function closeModal() {
        if (!modal) return;
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        clearStatus();
    }

    for (let r = 0; r < roleRadios.length; r++) {
        roleRadios[r].addEventListener("change", function() {
            updateRoleUI(this.value);
            clearStatus();
        });
    }

    if (tabLogin) tabLogin.addEventListener("click", function() { switchTab("login"); });
    if (tabRegister) tabRegister.addEventListener("click", function() { switchTab("register"); });

    if (loginBtn) loginBtn.addEventListener("click", function() { openModal("login"); });
    if (registerBtn) registerBtn.addEventListener("click", function() { openModal("register"); });

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (modal) {
        modal.addEventListener("click", function(e) {
            if (e.target === modal) closeModal();
        });
    }
    document.addEventListener("keydown", function(e) {
        if (e.key === "Escape" && modal && modal.classList.contains("open")) {
            closeModal();
        }
    });

    var demoStudent = id("demoStudentBtn");
    var demoProf = id("demoProfBtn");
    if (demoStudent) {
        demoStudent.addEventListener("click", function() {
            var rad = document.querySelector('input[name="authRole"][value="student"]');
            if (rad) { rad.checked = true; updateRoleUI("student"); }
            if (id("loginId")) id("loginId").value = "23MCA01";
            if (id("loginPass")) id("loginPass").value = "student123";
            clearStatus();
        });
    }
    if (demoProf) {
        demoProf.addEventListener("click", function() {
            var rad = document.querySelector('input[name="authRole"][value="professor"]');
            if (rad) { rad.checked = true; updateRoleUI("professor"); }
            if (id("loginId")) id("loginId").value = "prof@outr.ac.in";
            if (id("loginPass")) id("loginPass").value = "prof123";
            clearStatus();
        });
    }

    function updateNavSession(user) {
        var userProfile = id("userProfile");
        var userChipBtn = id("userChipBtn");
        var userAvatar = id("userAvatar");
        var userNameDisplay = id("userNameDisplay");
        var userRoleTag = id("userRoleTag");
        var userDropdown = id("userDropdown");

        var dropAvatar = id("dropAvatarLarge");
        var dropName = id("dropUserName");
        var dropMeta = id("dropUserMeta");
        var dropRole = id("dropUserRole");

        var memberBanner = id("memberBanner");
        var bannerGreeting = id("memberBannerGreeting");
        var bannerTag = id("memberBannerTag");

        if (!userProfile) return;

        if (user) {
            if (loginBtn) loginBtn.style.display = "none";
            if (registerBtn) registerBtn.style.display = "none";
            userProfile.style.display = "flex";

            var isProf = user.role === "professor";
            var icon = isProf ? "👨‍🏫" : "🎓";
            var roleTitle = isProf ? "Professor" : "Student";

            // Clean, friendly short display name
            var firstName = user.name ? user.name.split(" ")[0] : "User";
            if (isProf && !firstName.startsWith("Dr.") && !firstName.startsWith("Prof.")) {
                firstName = "Prof. " + firstName;
            }

            if (userAvatar) userAvatar.textContent = icon;
            if (userNameDisplay) userNameDisplay.textContent = firstName;
            if (userRoleTag) userRoleTag.textContent = roleTitle;

            if (dropAvatar) dropAvatar.textContent = icon;
            if (dropName) dropName.textContent = user.name;
            if (dropMeta) dropMeta.textContent = (user.program || user.designation || "") + (user.id ? " • " + user.id : "");
            if (dropRole) dropRole.textContent = roleTitle + " Portal Active";

            // Show and update member banner
            if (memberBanner) {
                memberBanner.style.display = "block";
                if (bannerGreeting) {
                    if (isProf) {
                        bannerGreeting.innerHTML = 'Welcome, <strong>' + safe(user.name) + '</strong> &bull; ' + safe(user.designation || "Faculty Member") + ' (School of Computer Sciences)';
                    } else {
                        bannerGreeting.innerHTML = 'Welcome, <strong>' + safe(user.name) + '</strong> &bull; ' + safe(user.program || "MCA") + ' (Roll: ' + safe(user.id || "N/A") + ')';
                    }
                }
                if (bannerTag) {
                    bannerTag.textContent = isProf ? "👨‍🏫 Faculty Portal" : "🎓 Student Portal";
                }
            }
        } else {
            if (loginBtn) loginBtn.style.display = "inline-block";
            if (registerBtn) registerBtn.style.display = "inline-block";
            userProfile.style.display = "none";
            if (userDropdown) userDropdown.classList.remove("show");
            if (userChipBtn) userChipBtn.classList.remove("active");
            if (memberBanner) memberBanner.style.display = "none";
        }
    }

    // Toggle User Dropdown
    var userChipBtn = id("userChipBtn");
    var userDropdown = id("userDropdown");
    if (userChipBtn && userDropdown) {
        userChipBtn.addEventListener("click", function(e) {
            e.stopPropagation();
            var isOpen = userDropdown.classList.toggle("show");
            userChipBtn.classList.toggle("active", isOpen);
            userChipBtn.setAttribute("aria-expanded", isOpen);
        });
    }

    // Close Dropdown on outside click
    document.addEventListener("click", function(e) {
        if (userDropdown && userDropdown.classList.contains("show")) {
            if (!userDropdown.contains(e.target) && e.target !== userChipBtn && !userChipBtn.contains(e.target)) {
                userDropdown.classList.remove("show");
                if (userChipBtn) userChipBtn.classList.remove("active");
            }
        }
    });

    if (userDropdown) {
        userDropdown.addEventListener("click", function(e) {
            if (e.target.closest("a")) {
                userDropdown.classList.remove("show");
                if (userChipBtn) userChipBtn.classList.remove("active");
            }
        });
    }

    // Member Banner Sign Out Button
    var memberLogout = id("memberLogoutBtn");
    if (memberLogout) {
        memberLogout.addEventListener("click", function() {
            try {
                localStorage.removeItem("outr_active_user");
            } catch (e) {}
            updateNavSession(null);
        });
    }

    try {
        var activeUser = JSON.parse(localStorage.getItem("outr_active_user"));
        if (activeUser) {
            updateNavSession(activeUser);
        }
    } catch (e) {}

    if (formLogin) {
        formLogin.addEventListener("submit", function(e) {
            e.preventDefault();
            var role = getSelectedRole();
            var inputId = id("loginId").value.trim();
            var inputPass = id("loginPass").value;

            if (!inputId || !inputPass) {
                showStatus("Please enter your " + (role === "student" ? "Roll No" : "Email/Faculty ID") + " and Password.", false);
                return;
            }

            var users = [];
            try {
                users = JSON.parse(localStorage.getItem("outr_users") || "[]");
            } catch (err) { users = []; }

            var matched = users.find(function(u) {
                var matchesRole = u.role === role;
                var matchesId = (u.id && u.id.toLowerCase() === inputId.toLowerCase()) ||
                                (u.email && u.email.toLowerCase() === inputId.toLowerCase()) ||
                                (u.facultyId && u.facultyId.toLowerCase() === inputId.toLowerCase());
                var matchesPass = u.pass === inputPass;
                return matchesRole && matchesId && matchesPass;
            });

            if (!matched) {
                showStatus("Invalid credentials for " + role + ". Check your ID or Password.", false);
                return;
            }

            try {
                localStorage.setItem("outr_active_user", JSON.stringify(matched));
            } catch (err) {}

            showStatus("✓ Welcome back, " + matched.name + "! Logged in successfully.", true);
            updateNavSession(matched);

            setTimeout(function() {
                closeModal();
                formLogin.reset();
            }, 800);
        });
    }

    if (formRegister) {
        formRegister.addEventListener("submit", function(e) {
            e.preventDefault();
            var role = getSelectedRole();
            var name = id("regName").value.trim();
            var email = id("regEmail").value.trim();
            var pass = id("regPass").value;
            var passConfirm = id("regPassConfirm").value;

            if (!name || !email || !pass) {
                showStatus("Please fill in all required fields.", false);
                return;
            }

            if (pass.length < 6) {
                showStatus("Password must be at least 6 characters.", false);
                return;
            }

            if (pass !== passConfirm) {
                showStatus("Passwords do not match.", false);
                return;
            }

            var users = [];
            try {
                users = JSON.parse(localStorage.getItem("outr_users") || "[]");
            } catch (err) { users = []; }

            var identifier = role === "student" ? (id("regRoll").value.trim() || email) : (id("regFacultyId").value.trim() || email);

            var existing = users.find(function(u) {
                return (u.email && u.email.toLowerCase() === email.toLowerCase()) ||
                       (u.id && u.id.toLowerCase() === identifier.toLowerCase());
            });

            if (existing) {
                showStatus("An account with this email or ID already exists. Please login.", false);
                return;
            }

            var newUser = {
                role: role,
                id: identifier,
                name: name,
                email: email,
                pass: pass,
                program: role === "student" ? (id("regProgram") ? id("regProgram").value : "MCA") : null,
                designation: role === "professor" ? (id("regDesignation") ? id("regDesignation").value : "Professor") : null
            };

            users.push(newUser);
            try {
                localStorage.setItem("outr_users", JSON.stringify(users));
                localStorage.setItem("outr_active_user", JSON.stringify(newUser));
            } catch (err) {}

            showStatus("✓ Account created successfully! Logging you in...", true);
            updateNavSession(newUser);

            setTimeout(function() {
                closeModal();
                formRegister.reset();
            }, 900);
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function() {
            try {
                localStorage.removeItem("outr_active_user");
            } catch (e) {}
            updateNavSession(null);
        });
    }

    if (id("forgotPassLink")) {
        id("forgotPassLink").addEventListener("click", function(e) {
            e.preventDefault();
            alert("For password assistance, please contact OUTR Academic Administration at info@outr.ac.in");
        });
    }
}

/* ---------- notice section: scrolling ticker & modal (like outr.ac.in) ---------- */
function buildNotices() {
    var track = id("noticeTrack");
    var fullList = id("noticesFullList");
    if (!track) return;

    var list = (data && data.notices && data.notices.length) ? data.notices : [
        { id: 1, title: "End Semester Examination 2026 Schedule for MCA & B.Tech Programmes published", date: "24 Nov 2026", tag: "Exams", isNew: true, link: "https://www.outr.ac.in/" },
        { id: 2, title: "OUTR Hackathon 2026 registration open for School of Computer Sciences students", date: "22 Nov 2026", tag: "Events", isNew: true, link: "#explore" },
        { id: 3, title: "Campus Placement Drive 2026: TCS, Infosys & Wipro shortlisting started", date: "20 Nov 2026", tag: "Placements", isNew: false, link: "#recruiters" },
        { id: 4, title: "National Research Conclave 2026: Call for Papers in Neural Networks & AI", date: "18 Nov 2026", tag: "Academic", isNew: false, link: "https://www.outr.ac.in/" },
        { id: 5, title: "Approved Syllabus structure for MCA & B.Tech 2026 available on official portal", date: "15 Nov 2026", tag: "Academic", isNew: false, link: "#syllabus" },
        { id: 6, title: "Registration for 2nd & 4th Semester Electives (Cloud Computing, Cyber Security)", date: "12 Nov 2026", tag: "Exams", isNew: false, link: "#programmes" }
    ];

    // Build ticker track - duplicate twice for seamless continuous scrolling
    var tickerHtml = "";
    for (let rep = 0; rep < 2; rep++) {
        for (let i = 0; i < list.length; i++) {
            let n = list[i];
            tickerHtml += '<a href="' + (n.link || '#') + '" class="notice-item' + (n.isNew ? ' is-new' : '') + '">' +
                (n.isNew ? '<span class="item-badge">NEW</span>' : '') +
                '<span class="notice-date">' + safe(n.date) + '</span>' +
                '<span class="notice-text">' + safe(n.title) + '</span>' +
                '</a>';
        }
    }
    track.innerHTML = tickerHtml;

    // Initialize and activate scrolling marquee (matching outr.ac.in)
    var marquee = id("noticeMarquee");
    if (marquee) {
        marquee.setAttribute("behavior", "scroll");
        marquee.setAttribute("direction", "left");
        marquee.setAttribute("scrollamount", "5");
        marquee.setAttribute("scrolldelay", "20");
        marquee.setAttribute("truespeed", "true");

        marquee.onmouseover = function() {
            if (typeof marquee.stop === "function") marquee.stop();
        };
        marquee.onmouseout = function() {
            if (typeof marquee.start === "function") marquee.start();
        };

        var tickerSection = id("noticeSection");
        if (tickerSection) {
            tickerSection.addEventListener("mouseenter", function() {
                if (typeof marquee.stop === "function") marquee.stop();
            });
            tickerSection.addEventListener("mouseleave", function() {
                if (typeof marquee.start === "function") marquee.start();
            });
            tickerSection.addEventListener("touchstart", function() {
                if (typeof marquee.stop === "function") marquee.stop();
            }, { passive: true });
            tickerSection.addEventListener("touchend", function() {
                if (typeof marquee.start === "function") marquee.start();
            }, { passive: true });
        }

        // Restart to ensure immediate rendering in Chromium
        if (typeof marquee.start === "function") {
            try {
                marquee.stop();
                marquee.start();
            } catch (e) {}
        }
    }

    // Render notices in Full Modal
    function renderModalNotices(filterTag) {
        if (!fullList) return;
        var filtered = (filterTag && filterTag !== "all") ? list.filter(function(x) { return x.tag === filterTag; }) : list;
        var html = "";
        for (let j = 0; j < filtered.length; j++) {
            let item = filtered[j];
            html += '<li class="n-card">' +
                '<div class="n-meta">' +
                    '<span class="n-tag">' + safe(item.tag) + '</span>' +
                    '<time class="n-time">' + safe(item.date) + '</time>' +
                    (item.isNew ? '<span class="new">NEW</span>' : '') +
                '</div>' +
                '<h4 class="n-title"><a href="' + (item.link || '#') + '"' + (item.link && item.link.startsWith('http') ? ' target="_blank" rel="noopener"' : '') + '>' + safe(item.title) + '</a></h4>' +
                '</li>';
        }
        fullList.innerHTML = html;
    }
    renderModalNotices("all");

    // Modal open/close listeners
    var modal = id("noticesModal");
    var openBtn = id("viewAllNoticesBtn");
    var closeBtn = id("noticesModalClose");

    if (openBtn && modal) {
        openBtn.addEventListener("click", function() {
            modal.classList.add("open");
            modal.setAttribute("aria-hidden", "false");
            document.body.style.overflow = "hidden";
        });
    }

    if (closeBtn && modal) {
        closeBtn.addEventListener("click", function() {
            modal.classList.remove("open");
            modal.setAttribute("aria-hidden", "true");
            document.body.style.overflow = "";
        });
    }

    if (modal) {
        modal.addEventListener("click", function(e) {
            if (e.target === modal) {
                modal.classList.remove("open");
                modal.setAttribute("aria-hidden", "true");
                document.body.style.overflow = "";
            }
        });
    }

    // Filter tab buttons
    var filterBtns = document.querySelectorAll(".n-filter-btn");
    for (let k = 0; k < filterBtns.length; k++) {
        filterBtns[k].addEventListener("click", function() {
            for (let f = 0; f < filterBtns.length; f++) { filterBtns[f].classList.remove("active"); }
            this.classList.add("active");
            renderModalNotices(this.dataset.filter);
        });
    }
}


/* ---------- dynamic OUTR campus photos (auto-rotating + changes on refresh) ---------- */
var OUTR_PHOTOS = [
    { url: "OUTR.png", title: "OUTR Main Campus & Administrative Block" },
    { url: "college1.jpg", title: "Academic Blocks & Lecture Theatres" },
    { url: "QT-odisha_5.png", title: "Campus Grounds & Innovation Centre" },
    { url: "Hackathon-2022.jpg", title: "School of Computer Sciences - Hackathon 2022" },
    { url: "76187671_105624100906048_3872976021749760000_n.jpg", title: "OUTR Bhubaneswar - Historic CET Heritage" }
];

// Rotate photo on every page refresh / load
var activeBgLayer = 1;
var photoIdx = 0;
try {
    var storedPhotoIdx = parseInt(localStorage.getItem("outr_photo_idx") || "-1", 10);
    photoIdx = (storedPhotoIdx + 1) % OUTR_PHOTOS.length;
    localStorage.setItem("outr_photo_idx", photoIdx);
} catch (e) {
    photoIdx = 0;
}

function setHeroPhoto(idx) {
    photoIdx = (idx + OUTR_PHOTOS.length) % OUTR_PHOTOS.length;
    var photo = OUTR_PHOTOS[photoIdx];
    var bg1 = id("heroBg1");
    var bg2 = id("heroBg2");
    var cap = id("heroPhotoCaption");

    if (cap) {
        cap.innerHTML = '<span>📷 Campus:</span> ' + safe(photo.title);
    }

    if (!bg1 || !bg2) return;

    if (activeBgLayer === 1) {
        bg2.style.backgroundImage = 'url("' + photo.url + '")';
        bg2.classList.add("on");
        bg1.classList.remove("on");
        activeBgLayer = 2;
    } else {
        bg1.style.backgroundImage = 'url("' + photo.url + '")';
        bg1.classList.add("on");
        bg2.classList.remove("on");
        activeBgLayer = 1;
    }
}

function buildHero() {
    var s = "";
    var d = "";
    for (let i = 0; i < data.hero.length; i++) {
        let h = data.hero[i];
        s += '<div class="slide' + (i === 0 ? " on" : "") + '"><p class="eb">' + safe(h.eyebrow) + "</p><h2>" + safe(h.h) + "</h2><p>" + safe(h.p) +
            '</p><a class="cta" href="' + h.a.h + '">' + safe(h.a.t) + '</a><a class="cta ghost" href="' + h.b.h + '">' + safe(h.b.t) + "</a></div>";
        d += '<li data-i="' + i + '"' + (i === 0 ? ' class="on"' : "") + "></li>";
    }
    id("heroSlides").innerHTML = s;
    id("heroDots").innerHTML = d;

    // Apply initial photo (fresh on each refresh)
    var bg1 = id("heroBg1");
    if (bg1) {
        bg1.style.backgroundImage = 'url("' + OUTR_PHOTOS[photoIdx].url + '")';
        bg1.classList.add("on");
    }
    var cap = id("heroPhotoCaption");
    if (cap) {
        cap.innerHTML = '<span>📷 Campus:</span> ' + safe(OUTR_PHOTOS[photoIdx].title);
    }

    startHero();
}

function showHero(n) {
    var slides = id("heroSlides").children;
    var dots = id("heroDots").children;
    heroNo = (n + slides.length) % slides.length;
    for (let i = 0; i < slides.length; i++) {
        slides[i].classList.toggle("on", i === heroNo);
        dots[i].classList.toggle("on", i === heroNo);
    }
    // Also crossfade to next OUTR campus photo
    setHeroPhoto(photoIdx + 1);
}

function startHero() {
    clearInterval(heroTimer);
    heroTimer = setInterval(function() { showHero(heroNo + 1); }, 5000);
}

id("hPrev").addEventListener("click", function() { if (data) { showHero(heroNo - 1); startHero(); } });
id("hNext").addEventListener("click", function() { if (data) { showHero(heroNo + 1); startHero(); } });
id("heroDots").addEventListener("click", function(e) {
    if (e.target.dataset.i) { showHero(Number(e.target.dataset.i)); startHero(); }
});

/* ---------- stats: <dl> with icons and animated counters ---------- */
var ICONS = {
    people: '<svg viewBox="0 0 24 24"><path d="M16 11a4 4 0 1 0-3.9-5A4 4 0 0 0 16 11zM8 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm8 1c-2.7 0-8 1.3-8 4v3h16v-3c0-2.7-5.3-4-8-4zM8 14c-.4 0-.9 0-1.4.1C4.700 14.600 2 15.700 2 17.500V20h4v-3c0-1.200.7-2.300 1.800-3z"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M4 4.500A2.500 2.500 0 0 1 6.500 2H20v17H6.500A1.500 1.500 0 0 0 5 20.500 1.500 1.500 0 0 0 6.500 22H20v-1H6.500a.5.5 0 0 1 0-1H21V1H6.500A3.500 3.500 0 0 0 3 4.500v16A3.500 3.500 0 0 0 6.500 24H21v-1H6.500A2.500 2.500 0 0 1 4 20.500z" transform="scale(.92) translate(1 0)"/></svg>',
    calendar: '<svg viewBox="0 0 24 24"><path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2zm-2 8h14v10H5z"/></svg>',
    award: '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-4 12.700V22l4-2 4 2v-7.300A7 7 0 0 0 12 2zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z"/></svg>'
};

function buildStats() {
    var html = "";
    for (let i = 0; i < data.stats.length; i++) {
        let s = data.stats[i];
        html += '<div><span class="ico">' + (ICONS[s.icon] || "") + '</span><dd data-to="' + s.value + '" data-suffix="' +
            safe(s.suffix) + '">0</dd><dt>' + safe(s.label) + "</dt></div>";
    }
    id("statList").innerHTML = html;
}

function runCounters() {
    var nums = id("statList").querySelectorAll("dd");
    for (let i = 0; i < nums.length; i++) {
        let el = nums[i];
        let to = Number(el.dataset.to);
        let step = 0;
        let run = setInterval(function() {
            step++;
            el.textContent = Math.round(to * step / 40) + (step >= 40 ? el.dataset.suffix : "");
            if (step >= 40) { clearInterval(run); }
        }, 30);
    }
}

/* ---------- about: text + <dl> facts ---------- */
function buildAbout() {
    var s = data.school;
    id("aboutText").textContent = s.about;
    id("visionQuote").textContent = s.vision;

    var facts = [
        ["Established", s.established + " (as " + s.formerly + ")"],
        ["Head of School", s.hod.name],
        ["Programmes", "B.Tech, M.Tech, MCA, Ph.D."],
        ["Address", s.contact.address],
        ["Phone", s.contact.phone],
        ["Email", s.contact.email]
    ];
    var html = "";
    for (let i = 0; i < facts.length; i++) {
        html += "<div><dt>" + safe(facts[i][0]) + "</dt><dd>" + safe(facts[i][1]) + "</dd></div>";
    }
    id("factList").innerHTML = html;
}

/* ---------- executive desk ---------- */
function buildDesk() {
    var html = "";
    for (let i = 0; i < data.desk.length; i++) {
        let d = data.desk[i];
        html += "<li>" + avatar(d.name, d.photo, "") + "<h4>" + safe(d.name) + "</h4><p>" + safe(d.role) +
            '</p><a href="' + safe(d.u) + '" target="_blank" rel="noopener">Read Message &rsaquo;</a></li>';
    }
    id("deskList").innerHTML = html;
}

/* ---------- mission / vision ---------- */
function buildVision() {
    var html = "";
    for (let i = 0; i < data.values.length; i++) {
        html += "<li><b>" + safe(data.values[i].t) + "</b>" + safe(data.values[i].h) + "</li>";
    }
    id("valueList").innerHTML = html;

    var m = "";
    for (let j = 0; j < data.school.mission.length; j++) {
        m += "<li>" + safe(data.school.mission[j]) + "</li>";
    }
    id("mvText").innerHTML = "<div><h3>Vision</h3><p>" + safe(data.school.vision) + "</p></div><div><h3>Mission</h3><ul>" + m + "</ul></div>";
}

/* ---------- programmes: <table> ---------- */
function buildProgrammes() {
    var html = "<caption>School of Computer Sciences, OUTR</caption><thead><tr><th>#</th><th>Level</th><th>Programme</th></tr></thead><tbody>";
    for (let i = 0; i < data.programmes.length; i++) {
        let p = data.programmes[i];
        html += "<tr><td>" + (i + 1) + '</td><td><span class="lvl">' + safe(p.level) + "</span></td><td>" + safe(p.name) + "</td></tr>";
    }
    id("progTable").innerHTML = html + "</tbody>";
}

/* ---------- syllabus: <details> + <dl> ---------- */
function buildSyllabus() {
    var sems = [];
    for (let i = 0; i < data.courses.length; i++) {
        if (sems.indexOf(data.courses[i].semester) === -1) { sems.push(data.courses[i].semester); }
    }
    sems.sort();
    var html = "";
    for (let s = 0; s < sems.length; s++) {
        html += "<details" + (s === 0 ? " open" : "") + "><summary>Semester " + sems[s] + "</summary><dl>";
        for (let j = 0; j < data.courses.length; j++) {
            let c = data.courses[j];
            if (c.semester === sems[s]) {
                html += "<div><dt>" + safe(c.code) + "</dt><dd>" + safe(c.title) + "<small>" + safe(c.credits) + " credits</small></dd></div>";
            }
        }
        html += "</dl></details>";
    }
    id("courseList").innerHTML = html;
}

/* photo with a fallback: the initials sit behind the picture, and if
   photos/<name>.jpg is missing the broken image is removed so initials show */
function avatar(name, photo, cls) {
    var img = photo ? '<img src="' + safe(photo) + '" alt="' + safe(name) + '" loading="lazy">' : "";
    return '<div class="photo ' + cls + '"><span>' + safe(initials(name)) + "</span>" + img + "</div>";
}

document.addEventListener("error", function(e) {
    if (e.target.tagName === "IMG" && e.target.parentNode.classList.contains("photo")) {
        e.target.remove();
    }
}, true);

/* ---------- faculty grouped by designation (no filters) ---------- */
function buildFaculty() {
    id("facultyCount").textContent = data.faculty.length + " faculty members of the School of Computer Sciences.";
    var order = ["Professor", "Associate Professor", "Assistant Professor", "Contractual Faculty"];
    var html = "";
    for (let g = 0; g < order.length; g++) {
        let group = [];
        for (let i = 0; i < data.faculty.length; i++) {
            if (data.faculty[i].designation === order[g]) { group.push(data.faculty[i]); }
        }
        if (group.length === 0) { continue; }
        let compact = (order[g] === "Contractual Faculty");
        html += '<div class="fgroup"><h3>' + safe(order[g]) + "<span>" + group.length + "</span></h3>" +
            '<ul class="people' + (compact ? " compact" : "") + '">';
        for (let k = 0; k < group.length; k++) {
            let f = group[k];
            html += "<li>" + avatar(f.name, f.photo, "av-" + slug(f.designation)) +
                "<div><h4>" + safe(f.name) + "</h4><p>" + safe(f.designation) + "</p>" +
                '<p><a href="mailto:' + safe(f.email) + '">' + safe(f.email) + "</a></p>" +
                '<a href="' + safe(f.profile) + '" target="_blank" rel="noopener">View profile &rsaquo;</a></div></li>';
        }
        html += "</ul></div>";
    }
    id("facultyGroups").innerHTML = html;
}

/* ---------- explore (dl) ---------- */
function buildExplore() {
    var e = "";
    for (let j = 0; j < data.explore.length; j++) {
        e += "<div><dt>" + safe(data.explore[j].t) + "</dt><dd>" + safe(data.explore[j].d) + "</dd></div>";
    }
    id("exploreList").innerHTML = e;
}

/* ---------- recruiters + links ---------- */
function buildLinks() {
    var r = "";
    for (let k = 0; k < 3; k++) {
        for (let i = 0; i < data.recruiters.length; i++) { r += "<li>" + safe(data.recruiters[i]) + "</li>"; }
    }
    id("recTrack").innerHTML = r;

    var g = "";
    for (let i = 0; i < data.govLinks.length; i++) {
        g += '<li><a href="' + data.uni.site + '" target="_blank" rel="noopener">' + safe(data.govLinks[i]) + "<span>&rarr;</span></a></li>";
    }
    id("govList").innerHTML = g;

    var m = "";
    for (let j = 0; j < data.importantPortals.length; j++) {
        m += '<li><a href="' + data.uni.site + '" target="_blank" rel="noopener">' + safe(data.importantPortals[j]) + "<span>&rarr;</span></a></li>";
    }
    id("impList").innerHTML = m;
}

/* ---------- contact: validation + localStorage ---------- */
function buildContact() {
    var c = data.school.contact;
    id("contactInfo").innerHTML = safe(c.address) + "<br>Phone: " + safe(c.phone) + "<br>Email: " + safe(c.email);
}

function getMessages() {
    try { return JSON.parse(localStorage.getItem("csMessages")) || []; } catch (e) { return []; }
}

function showMessages() {
    var msgs = getMessages();
    var html = "";
    for (let i = msgs.length - 1; i >= 0; i--) {
        html += "<li><b>" + safe(msgs[i].name) + "</b><br>" + safe(msgs[i].message) + "<br><small>" + safe(msgs[i].time) + "</small></li>";
    }
    id("messageList").innerHTML = html || '<li class="empty">No messages yet.</li>';
}

id("contactForm").addEventListener("submit", function(e) {
    e.preventDefault();
    var name = id("cName").value.trim();
    var email = id("cEmail").value.trim();
    var msg = id("cMsg").value.trim();
    var status = id("formStatus");

    if (name === "" || msg === "") {
        status.className = "err";
        status.textContent = "Please enter your name and message.";
        return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.className = "err";
        status.textContent = "Please enter a valid email address.";
        return;
    }
    var msgs = getMessages();
    msgs.push({ name: name, email: email, message: msg, time: new Date().toLocaleString() });
    try {
        localStorage.setItem("csMessages", JSON.stringify(msgs));
        status.className = "ok";
        status.textContent = "Message saved. Thank you!";
    } catch (err) {
        status.className = "err";
        status.textContent = "Could not save the message.";
    }
    this.reset();
    showMessages();
});

/* ---------- footer + visit counter ---------- */
function buildFooter() {
    id("footAbout").textContent = data.footer.about;
    id("footAddr").innerHTML = safe(data.school.contact.address) + "<br>" + safe(data.school.contact.phone) + " | " + safe(data.school.contact.email);

    var s = "";
    for (let i = 0; i < data.footer.social.length; i++) {
        s += '<li><a href="' + data.uni.site + '" target="_blank" rel="noopener">' + safe(data.footer.social[i]) + "</a></li>";
    }
    id("social").innerHTML = s;

    var c = "";
    for (let j = 0; j < data.footer.cols.length; j++) {
        let col = data.footer.cols[j];
        c += "<div><h3>" + safe(col.h) + "</h3>";
        for (let k = 0; k < col.links.length; k++) {
            c += '<a href="' + data.uni.site + '" target="_blank" rel="noopener">' + safe(col.links[k]) + "</a>";
        }
        c += "</div>";
    }
    id("footCols").innerHTML = c;
}

function countVisit() {
    var total = 1;
    try {
        total = Number(localStorage.getItem("csVisits") || 0) + 1;
        localStorage.setItem("csVisits", total);
    } catch (e) {}
    id("visits").textContent = "Visits from this browser: " + total;
}

/* ---------- scroll effects: reveal, counters, back-to-top, active link ---------- */
function watchScroll() {
    var secs = document.querySelectorAll("main > section:not(#hero)");
    for (let i = 0; i < secs.length; i++) { secs[i].classList.add("rv"); }

    var seen = new IntersectionObserver(function(entries) {
        for (let i = 0; i < entries.length; i++) {
            if (entries[i].isIntersecting) {
                entries[i].target.classList.add("in");
                if (entries[i].target.id === "stats") { runCounters(); }
                seen.unobserve(entries[i].target);
            }
        }
    }, { threshold: 0.12 });
    for (let j = 0; j < secs.length; j++) { seen.observe(secs[j]); }
}

window.addEventListener("scroll", function() {
    id("toTop").classList.toggle("show", window.scrollY > 500);
    var links = id("subLinks").querySelectorAll("a");
    for (let i = 0; i < links.length; i++) {
        var sec = document.querySelector(links[i].getAttribute("href"));
        if (sec) {
            var r = sec.getBoundingClientRect();
            links[i].classList.toggle("on", r.top < 100 && r.bottom > 100);
        }
    }
});
id("toTop").addEventListener("click", function() { window.scrollTo({ top: 0, behavior: "smooth" }); });