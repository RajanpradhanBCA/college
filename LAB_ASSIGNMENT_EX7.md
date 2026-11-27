# ODISHA UNIVERSITY OF TECHNOLOGY AND RESEARCH (OUTR), BHUBANESWAR
## SCHOOL OF COMPUTER SCIENCES
### MASTER OF COMPUTER APPLICATIONS (MCA) — 1ST SEMESTER
### LAB COURSE: WEB TECHNOLOGY & DESIGN (WTD) LAB

---

## EXPERIMENT NO: 07

### **TOPIC / TITLE:**
**Design and Implementation of a Dynamic, Responsive Departmental Web Portal with Asynchronous JSON Data Integration, Role-Based Authentication, Dynamic Hero Carousel, and Live Scrolling Announcements.**

---

### **1. OBJECTIVE / AIM:**
To design and develop a responsive, modular institutional web portal for the School of Computer Sciences (OUTR) using **HTML5, CSS3, JavaScript (ES6), and JSON**, incorporating:
1. **Centered Bilingual Header**: English & Odia typography with institutional branding.
2. **Simplified Responsive Navigation**: Unified navbar with role-based Student and Professor Login / Registration dialogs.
3. **Live Scrolling Announcements Ticker**: Horizontal auto-scrolling news ticker with pause-on-hover and resume-on-leave functionality.
4. **Dynamic Campus Hero Banner**: Auto-rotating background photo carousel that transitions smoothly every 5 seconds and selects a fresh campus photo on every page refresh.
5. **Asynchronous JSON Data Fetching**: Parsing `Department.json` via Fetch API to dynamically render university details, faculty profiles, and departmental notices.

---

### **2. SOFTWARE & ENVIRONMENT REQUIREMENTS:**
- **Operating System:** Windows 10/11 / Linux / macOS
- **Development Tools / Editor:** Visual Studio Code (VS Code) / Sublime Text
- **Web Browser:** Google Chrome / Microsoft Edge / Mozilla Firefox
- **Technologies Used:** HTML5, CSS3, Modern JavaScript (Vanilla ES6), JSON

---

### **3. SYSTEM ARCHITECTURE & FILE STRUCTURE:**
```
EX 7/
├── index.html          --> Main semantic HTML5 markup
├── style.css           --> Responsive CSS3 styling & animations
├── script.js           --> DOM manipulation, Fetch API & event handling
├── Department.json     --> Centralized JSON data source
└── [images/*.jpg, png] --> Campus photos and institutional logo
```

---

### **4. CORE WRITABLE CODE (FOR LAB RECORD / ASSIGNMENT NOTEBOOK)**

> **Note for Record Writing:** The complete production project contains several thousand lines for full university details. Below are the **exact essential, writable core code segments** containing all structural elements, styles, and logic required for the assignment.

---

#### **PART A: ESSENTIAL HTML5 MARKUP (`index.html`)**

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>School of Computer Sciences | OUTR Bhubaneswar</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>

    <!-- 1. Centered Bilingual Header -->
    <header id="topHead">
        <div class="head-center">
            <a href="https://www.outr.ac.in/" target="_blank" class="brand">
                <img src="Odisha_University_of_Technology_and_Research_Logo.png" alt="OUTR Logo" class="logo">
                <div class="titles">
                    <span id="nameOr" class="lang-or">ଓଡ଼ିଶା ପ୍ରଯୁକ୍ତି ଓ ଗବେଷଣା ବିଶ୍ୱବିଦ୍ୟାଳୟ</span>
                    <h1 id="nameEn">Odisha University of Technology and Research</h1>
                    <p class="tagline">School of Computer Sciences &bull; Estd. 1993</p>
                </div>
            </a>
        </div>
    </header>

    <!-- 2. Responsive Navigation Bar with Auth Controls -->
    <nav id="nav">
        <div class="nav-container">
            <div class="nav-brand"><span>OUTR</span> SCS</div>
            <button id="menuBtn" class="menu-toggle" aria-label="Toggle Menu">&#9776;</button>
            <div id="navLinksWrap" class="nav-links">
                <a href="#about" class="active">About</a>
                <a href="#programmes">Programmes</a>
                <a href="#faculty">Faculty</a>
                <a href="#recruiters">Placements</a>
                <a href="#contact">Contact</a>
            </div>
            <div id="authNavActions" class="auth-actions">
                <button id="loginBtn" class="btn-login" type="button">Login</button>
                <button id="registerBtn" class="btn-register" type="button">Register</button>
            </div>
            <div id="userChip" class="user-chip" style="display:none;">
                <span id="userChipRole" class="badge">Student</span>
                <span id="userChipName">User</span>
                <button id="userChipLogout" type="button">Sign Out</button>
            </div>
        </div>
    </nav>

    <!-- 3. Scrolling Notice Ticker (OUTR Pattern) -->
    <section id="noticeSection" class="notice-ticker-wrap">
        <div class="notice-label">
            <span>📢 NOTICES</span>
            <span class="notice-live-badge">NEW</span>
        </div>
        <div class="notice-marquee-wrap">
            <marquee id="noticeMarquee" behavior="scroll" direction="left" scrollamount="5" scrolldelay="20" truespeed="true" onmouseover="this.stop();" onmouseout="this.start();">
                <span id="noticeTrack" class="notice-track"></span>
            </marquee>
        </div>
        <button id="viewAllNoticesBtn" class="notice-all-btn" type="button">View All &rsaquo;</button>
    </section>

    <!-- 4. Dynamic Hero Background Section -->
    <main id="main">
        <section id="hero">
            <div id="heroBg1" class="hero-bg on"></div>
            <div id="heroBg2" class="hero-bg"></div>
            <div class="hero-overlay"></div>
            <div class="hero-content">
                <span class="hero-badge">Excellence in Computing Since 1993</span>
                <h2>School of Computer Sciences</h2>
                <p id="heroSub">Empowering technologists through innovation, research & ethical engineering.</p>
                <div class="hero-btns">
                    <a href="#programmes" class="btn-primary">Explore Programmes</a>
                    <a href="#faculty" class="btn-secondary">Meet Faculty</a>
                </div>
            </div>
        </section>

        <!-- 5. Dynamic Data Rendering Sections -->
        <section id="about" class="content-sec">
            <h3 class="sec-title">About the School</h3>
            <p id="aboutText">Loading departmental information...</p>
        </section>

        <section id="faculty" class="content-sec">
            <h3 class="sec-title">Distinguished Faculty</h3>
            <div id="facultyGrid" class="grid-cards"></div>
        </section>
    </main>

    <!-- 6. Role-Based Auth Modal (Student & Professor) -->
    <div id="authModal" class="modal-overlay" style="display:none;">
        <div class="modal-card">
            <button id="modalClose" class="modal-close">&times;</button>
            <div class="role-selector">
                <label><input type="radio" name="authRole" value="student" checked> Student</label>
                <label><input type="radio" name="authRole" value="professor"> Professor</label>
            </div>
            <div class="tab-header">
                <button id="tabLogin" class="tab-btn active">Sign In</button>
                <button id="tabRegister" class="tab-btn">Register</button>
            </div>
            <form id="formLogin">
                <input id="loginId" type="text" placeholder="Roll No / Email" required>
                <input id="loginPass" type="password" placeholder="Password" required>
                <button type="submit" class="btn-submit">Login</button>
            </form>
            <p id="authStatus" class="auth-status"></p>
        </div>
    </div>

    <script src="script.js"></script>
</body>
</html>
```

---

#### **PART B: ESSENTIAL CSS3 STYLING (`style.css`)**

```css
/* Color Palette & Global Variables */
:root {
  --navy: #0f2e4d;
  --maroon: #801818;
  --orange: #e05e00;
  --gold: #f4b41a;
  --bg-light: #f7f9fc;
  --text-dark: #1b2733;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Segoe UI', Tahoma, sans-serif; background: var(--bg-light); color: var(--text-dark); }

/* Centered Bilingual Header */
#topHead { background: #ffffff; padding: 14px 20px; border-bottom: 3px solid var(--orange); }
.head-center { display: flex; justify-content: center; text-align: center; }
.brand { display: flex; align-items: center; gap: 16px; text-decoration: none; color: inherit; }
.logo { width: 72px; height: 72px; object-fit: contain; }
.lang-or { font-family: 'Kalinga', 'Odia', serif; font-size: 1.6rem; color: var(--maroon); font-weight: 700; display: block; }
#nameEn { font-size: 1.35rem; color: var(--navy); font-weight: 800; letter-spacing: .02em; }
.tagline { font-size: .9rem; color: #555; }

/* Navigation Bar */
#nav { background: var(--navy); color: #fff; position: sticky; top: 0; z-index: 100; box-shadow: 0 2px 8px rgba(0,0,0,0.2); }
.nav-container { max-width: 1200px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; padding: 0 16px; height: 56px; }
.nav-brand { font-weight: 800; color: var(--gold); }
.nav-links { display: flex; gap: 18px; }
.nav-links a { color: #e1e9f2; text-decoration: none; font-weight: 600; font-size: .92rem; transition: color .2s; }
.nav-links a:hover, .nav-links a.active { color: var(--gold); }
.auth-actions button { padding: 6px 14px; border-radius: 4px; font-weight: 700; cursor: pointer; border: none; }
.btn-login { background: transparent; color: #fff; border: 1px solid var(--gold) !important; margin-right: 8px; }
.btn-register { background: var(--orange); color: #fff; }

/* Scrolling Notice Ticker (outr.ac.in style) */
.notice-ticker-wrap { display: flex; align-items: center; height: 44px; background: linear-gradient(90deg, #701414, var(--maroon)); color: #fff; border-bottom: 2px solid var(--orange); }
.notice-label { display: flex; align-items: center; gap: 6px; background: var(--orange); height: 100%; padding: 0 16px; font-weight: 800; font-size: .84rem; flex-shrink: 0; }
.notice-live-badge { background: #fff; color: var(--maroon); font-size: .65rem; padding: 2px 6px; border-radius: 4px; font-weight: 800; }
.notice-marquee-wrap { flex: 1 1 0; min-width: 0; overflow: hidden; height: 100%; display: flex; align-items: center; }
#noticeMarquee { display: block; width: 100%; height: 100%; line-height: 44px; white-space: nowrap; overflow: hidden; }
.notice-track { display: inline-flex; align-items: center; white-space: nowrap; }
.notice-item { display: inline-flex; align-items: center; gap: 8px; color: #fff; text-decoration: none; font-size: .88rem; padding: 0 1.8rem; }
.notice-item::after { content: "•"; color: var(--gold); margin-left: 1rem; }
.notice-item:hover { color: var(--gold); }
.notice-all-btn { background: rgba(0,0,0,0.3); color: #fff; border: none; height: 100%; padding: 0 16px; font-weight: 700; cursor: pointer; }

/* Dynamic Hero Section */
#hero { position: relative; height: 450px; display: flex; align-items: center; justify-content: center; color: #fff; text-align: center; overflow: hidden; }
.hero-bg { position: absolute; inset: 0; background-size: cover; background-position: center; opacity: 0; transition: opacity 1.2s ease-in-out; }
.hero-bg.on { opacity: 1; }
.hero-overlay { position: absolute; inset: 0; background: rgba(15, 46, 77, 0.65); }
.hero-content { position: relative; z-index: 2; max-width: 800px; padding: 20px; }
.hero-content h2 { font-size: 2.5rem; margin: 12px 0; color: #fff; text-shadow: 0 2px 4px rgba(0,0,0,0.5); }

/* Content Cards & Grid */
.content-sec { max-width: 1200px; margin: 40px auto; padding: 0 20px; }
.sec-title { font-size: 1.8rem; color: var(--navy); border-left: 5px solid var(--orange); padding-left: 12px; margin-bottom: 20px; }
.grid-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; }
.card { background: #fff; border-radius: 8px; padding: 18px; box-shadow: 0 4px 12px rgba(0,0,0,0.06); text-align: center; }
.card h4 { color: var(--navy); margin-top: 8px; }

/* Modal Styles */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-card { background: #fff; width: 90%; max-width: 420px; border-radius: 8px; padding: 24px; position: relative; }
.modal-close { position: absolute; right: 14px; top: 12px; font-size: 1.5rem; background: none; border: none; cursor: pointer; }
.modal-card input { width: 100%; padding: 10px; margin: 10px 0; border: 1px solid #ccc; border-radius: 4px; }
.btn-submit { width: 100%; padding: 12px; background: var(--orange); color: #fff; font-weight: 700; border: none; border-radius: 4px; cursor: pointer; }
```

---

#### **PART C: ESSENTIAL JAVASCRIPT LOGIC (`script.js`)**

```javascript
/* ==========================================================================
   OUTR School of Computer Sciences - Core Application Logic
   ========================================================================== */
var data = null;

// Helper function
function id(elementId) {
    return document.getElementById(elementId);
}

// 1. Asynchronously Fetch Department Data from JSON
window.addEventListener("DOMContentLoaded", function () {
    fetch("Department.json")
        .then(function (res) {
            if (!res.ok) throw new Error("Network response was not ok");
            return res.json();
        })
        .then(function (json) {
            data = json;
            buildNotices();
            renderDepartmentInfo();
            renderFaculty();
        })
        .catch(function (err) {
            console.error("Data fetch failed:", err);
            buildNotices(); // Use fallback notices
        });

    initAuth();
    initHeroPhotos();
    initMobileNav();
});

// 2. Build & Activate Scrolling Notice Marquee (Pause on Hover)
function buildNotices() {
    var track = id("noticeTrack");
    var marquee = id("noticeMarquee");
    if (!track) return;

    var list = (data && data.notices) ? data.notices : [
        { title: "End Semester Examination 2026 Schedule for MCA & B.Tech published", date: "24 Nov 2026", isNew: true },
        { title: "OUTR Hackathon 2026 registration open for Computing Students", date: "22 Nov 2026", isNew: true },
        { title: "Campus Placement Drive 2026: Shortlisting announced", date: "20 Nov 2026", isNew: false }
    ];

    // Duplicate list items to create a continuous stream
    var html = "";
    for (var rep = 0; rep < 2; rep++) {
        for (var i = 0; i < list.length; i++) {
            var n = list[i];
            html += '<a href="#" class="notice-item">' +
                (n.isNew ? '<span class="notice-live-badge">NEW</span> ' : '') +
                '<strong>[' + n.date + ']</strong> ' + n.title +
                '</a>';
        }
    }
    track.innerHTML = html;

    // Configure marquee and mouse hover interactions
    if (marquee) {
        marquee.setAttribute("scrollamount", "5");
        marquee.setAttribute("direction", "left");
        marquee.onmouseover = function () { if (marquee.stop) marquee.stop(); };
        marquee.onmouseout = function () { if (marquee.start) marquee.start(); };
        if (marquee.start) {
            try { marquee.stop(); marquee.start(); } catch (e) {}
        }
    }
}

// 3. Dynamic Hero Campus Photos Rotator & Refresh Trigger
var CAMPUS_PHOTOS = ["OUTR.png", "college1.jpg", "Hackathon-2022.jpg", "QT-odisha_5.png"];
var heroIdx = 0;

function initHeroPhotos() {
    var bg1 = id("heroBg1");
    var bg2 = id("heroBg2");
    if (!bg1 || !bg2) return;

    // Pick a random campus photo on page refresh
    heroIdx = Math.floor(Math.random() * CAMPUS_PHOTOS.length);
    bg1.style.backgroundImage = 'url("' + CAMPUS_PHOTOS[heroIdx] + '")';

    // Auto-rotate every 5 seconds with crossfade transition
    var activeBg = 1;
    setInterval(function () {
        heroIdx = (heroIdx + 1) % CAMPUS_PHOTOS.length;
        var nextPhoto = 'url("' + CAMPUS_PHOTOS[heroIdx] + '")';

        if (activeBg === 1) {
            bg2.style.backgroundImage = nextPhoto;
            bg2.classList.add("on");
            bg1.classList.remove("on");
            activeBg = 2;
        } else {
            bg1.style.backgroundImage = nextPhoto;
            bg1.classList.add("on");
            bg2.classList.remove("on");
            activeBg = 1;
        }
    }, 5000);
}

// 4. Role-Based Authentication (Student & Professor)
function initAuth() {
    var modal = id("authModal");
    var loginBtn = id("loginBtn");
    var closeBtn = id("modalClose");
    var form = id("formLogin");
    var status = id("authStatus");

    if (loginBtn && modal) {
        loginBtn.addEventListener("click", function () {
            modal.style.display = "flex";
            if (status) status.textContent = "";
        });
    }
    if (closeBtn && modal) {
        closeBtn.addEventListener("click", function () {
            modal.style.display = "none";
        });
    }

    if (form) {
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var role = document.querySelector('input[name="authRole"]:checked').value;
            var uid = id("loginId").value.trim();
            var pass = id("loginPass").value.trim();

            if (!uid || !pass) {
                status.textContent = "Please fill in all credentials.";
                status.style.color = "red";
                return;
            }

            // Simulate authentication and persistent session
            localStorage.setItem("currentUser", JSON.stringify({ id: uid, role: role }));
            status.textContent = "Login Successful! Welcome, " + role.toUpperCase();
            status.style.color = "green";

            setTimeout(function () {
                modal.style.display = "none";
                updateUserChip(uid, role);
            }, 900);
        });
    }
}

function updateUserChip(name, role) {
    if (id("authNavActions")) id("authNavActions").style.display = "none";
    if (id("userChip")) {
        id("userChip").style.display = "flex";
        id("userChipRole").textContent = role.toUpperCase();
        id("userChipName").textContent = name;
    }
}

// 5. Render Data from JSON
function renderDepartmentInfo() {
    if (data && data.school && id("aboutText")) {
        id("aboutText").textContent = data.school.about;
    }
}

function renderFaculty() {
    var grid = id("facultyGrid");
    if (!grid || !data || !data.faculty) return;
    var html = "";
    data.faculty.slice(0, 4).forEach(function (f) {
        html += '<div class="card">' +
            '<h4>' + f.name + '</h4>' +
            '<p class="designation">' + f.designation + '</p>' +
            '<small>' + f.email + '</small>' +
            '</div>';
    });
    grid.innerHTML = html;
}

function initMobileNav() {
    var btn = id("menuBtn");
    var links = id("navLinksWrap");
    if (btn && links) {
        btn.addEventListener("click", function () {
            links.classList.toggle("show");
        });
    }
}
```

---

#### **PART D: SAMPLE JSON STRUCTURE (`Department.json`)**

```json
{
  "uni": {
    "en": "Odisha University of Technology and Research",
    "or": "ଓଡ଼ିଶା ପ୍ରଯୁକ୍ତି ଓ ଗବେଷଣା ବିଶ୍ୱବିଦ୍ୟାଳୟ",
    "site": "https://www.outr.ac.in/"
  },
  "school": {
    "about": "The School of Computer Sciences was established in 1993 and is one of the oldest schools offering B.Tech, M.Tech, and MCA programmes with research in neural networks and pattern recognition.",
    "hod": {
      "name": "Dr. Ranjan Kumar Dash",
      "designation": "Professor & Head of the School"
    }
  },
  "notices": [
    {
      "id": 1,
      "title": "End Semester Examination 2026 Schedule for MCA & B.Tech Programmes published",
      "date": "24 Nov 2026",
      "tag": "Exams",
      "isNew": true
    },
    {
      "id": 2,
      "title": "OUTR Hackathon 2026 registration open for Computing Students",
      "date": "22 Nov 2026",
      "tag": "Events",
      "isNew": true
    }
  ],
  "faculty": [
    {
      "id": 1,
      "name": "Dr. Ranjan Kumar Dash",
      "designation": "Professor & Head",
      "email": "rkdash@outr.ac.in"
    },
    {
      "id": 2,
      "name": "Dr. Jibitesh Mishra",
      "designation": "Professor",
      "email": "jmishra@outr.ac.in"
    }
  ]
}
```

---

### **5. WORKING PRINCIPLE & OUTPUT VERIFICATION:**

1. **Header Rendering**:
   - The bilingual university title is centered with prominent Odia script rendered via font hierarchy and English block titles.
2. **Scrolling Notice Ticker**:
   - The `<marquee>` element is configured with `direction="left"` and `scrollamount="5"`.
   - On `mouseover`, the `this.stop()` method freezes the notice under cursor, allowing users to read and click links.
   - On `mouseout`, `this.start()` smoothly resumes horizontal scrolling.
3. **Hero Image Transition**:
   - Uses two overlay divs (`#heroBg1` and `#heroBg2`) with `opacity` toggles in CSS.
   - Every 5000ms (5 seconds), JavaScript advances the array index and applies a crossfade without white flicker.
   - On page refresh, `Math.random()` loads a distinct campus photograph.
4. **Authentication Flow**:
   - Users select their role (Student or Professor) via radio buttons.
   - Submitting the form validates credentials and persists session state using browser `localStorage`.
   - The login/register buttons in the navbar dynamically transform into a user profile chip showing the active role and a Sign Out button.

---

### **6. VIVA-VOCE QUESTIONS & ANSWERS (FOR LAB EXAM):**

**Q1: What is the purpose of the `<marquee>` tag and what are its key attributes?**
> **Ans:** `<marquee>` is an HTML element used to create horizontally or vertically scrolling text or images. Key attributes include `behavior="scroll"`, `direction="left|right|up|down"`, `scrollamount` (speed of movement in pixels per step), and `scrolldelay` (interval between steps in milliseconds).

**Q2: How is the pause-on-hover effect implemented on the notice ticker?**
> **Ans:** Through event handlers: `onmouseover="this.stop();"` invokes the DOM marquee method to pause scrolling, and `onmouseout="this.start();"` resumes motion when the pointer exits.

**Q3: How does `fetch()` work when reading local JSON data?**
> **Ans:** `fetch("Department.json")` sends an asynchronous HTTP GET request and returns a Promise. When resolved, `.then(res => res.json())` parses the raw JSON stream into a native JavaScript object for DOM rendering.

**Q4: How was the image crossfade effect achieved in the hero banner?**
> **Ans:** By stacking two background `<div>` elements with `position: absolute; inset: 0;` and controlling their visibility via CSS `transition: opacity 1.2s ease-in-out;` and JavaScript alternating the `.on` class.

**Q5: What is the benefit of storing user credentials or session in `localStorage`?**
> **Ans:** `localStorage` retains key-value data across page refreshes and browser tabs without expiration, allowing the user's logged-in status (e.g. Student / Professor) to persist seamlessly.

---

### **7. CONCLUSION:**
The responsive departmental web portal was successfully designed and tested. The project demonstrated the effective integration of semantic HTML5, modular CSS3 flexbox/grid layouts, dynamic asynchronous data binding with JSON, interactive UI components with marquee scrolling, and client-side authentication.
