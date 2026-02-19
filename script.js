// --- CẤU TRÚC DỮ LIỆU MỚI (Thêm tags và EXIF) ---
const portfolioData = [
    {
        id: "album-chau-au",
        title: "Châu Âu Mùa Thu",
        coverImage: "cover-phong-canh.jpg",
        date: "Oct 2025",
        tags: ["landscape", "art"], // Thể loại của album này
        photos: [
            { 
                src: "anh1.jpg", title: "Bình Minh Hồ Eibsee", desc: "Khoảnh khắc sương tan...",
                exif: { camera: "Sony A7IV", lens: "FE 24-70mm GM II", settings: "35mm | f/8 | 1/100s | ISO 100" }
            },
            { 
                src: "anh2.jpg", title: "Rừng Đen", desc: "Chiều sâu của khu rừng...",
                exif: { camera: "Fujifilm X-T5", lens: "XF 33mm f/1.4", settings: "33mm | f/2 | 1/250s | ISO 400" }
            }
        ]
    },
    {
        id: "album-duong-pho-duc",
        title: "Nhịp Sống Berlin",
        coverImage: "cover-duong-pho.jpg",
        date: "Dec 2025",
        tags: ["street"],
        photos: [
            { 
                src: "anh3.jpg", title: "Góc Phố Tĩnh Lặng", desc: "Một người đợi tàu...",
                exif: { camera: "Ricoh GR IIIx", lens: "Fixed 40mm", settings: "f/2.8 | 1/500s | ISO 800" }
            }
        ]
    }
    // Copy thêm các khối album khác vào đây...
];

let currentPhotos = [];

// --- 1. PRELOADER & INIT ---
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    preloader.style.opacity = '0';
    preloader.style.visibility = 'hidden';
});

// CHỐNG CLICK CHUỘT PHẢI (Bảo vệ ảnh cơ bản)
document.addEventListener('contextmenu', event => event.preventDefault());

// --- 2. DARK MODE TOGGLE ---
const themeToggle = document.getElementById('theme-toggle');
const htmlElement = document.documentElement;
const icon = themeToggle.querySelector('i');

// Kiểm tra cài đặt cũ của người dùng
const currentTheme = localStorage.getItem('theme') || 'light';
htmlElement.setAttribute('data-theme', currentTheme);
updateThemeIcon(currentTheme);

themeToggle.addEventListener('click', () => {
    let theme = htmlElement.getAttribute('data-theme');
    let newTheme = theme === 'light' ? 'dark' : 'light';
    htmlElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
});

function updateThemeIcon(theme) {
    if (theme === 'dark') {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
}

// --- 4. RENDER & FILTER ALBUMS ---
const albumContainer = document.getElementById('album-container');

function renderAlbums(filterTag) {
    albumContainer.innerHTML = ''; // Xóa danh sách cũ
    
    portfolioData.forEach((album, index) => {
        // Nếu filter là 'all' HOẶC album có chứa tag được chọn thì mới hiển thị
        if (filterTag === 'all' || album.tags.includes(filterTag)) {
            const div = document.createElement('div');
            div.className = 'album-card fade-in-element';
            div.onclick = () => openAlbum(index);
            div.innerHTML = `
                <img src="images/${album.coverImage}" alt="${album.title}" loading="lazy">
                <div class="album-info">
                    <h3>${album.title}</h3>
                    <p>${album.tags.join(' / ')} — ${album.date}</p>
                </div>
            `;
            albumContainer.appendChild(div);
        } // ĐÂY LÀ DẤU NGOẶC ĐÓNG LỆNH IF MÀ CHÚNG TA BỊ THIẾU
    });
    
    // Kích hoạt lại hiệu ứng fade-in cho các phần tử mới
    observeElements();
}

// Gọi lần đầu để hiện tất cả album
renderAlbums('all');

function filterAlbums(tag) {
    // Cập nhật nút active
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    renderAlbums(tag);
}

// --- 5. OPEN ALBUM & PHOTOS ---
function openAlbum(albumIndex) {
    const album = portfolioData[albumIndex];
    currentPhotos = album.photos;
    document.getElementById('current-album-title').innerText = album.title;
    const gallery = document.getElementById('photo-gallery');
    gallery.innerHTML = '';
    
    currentPhotos.forEach((photo, photoIndex) => {
        const div = document.createElement('div');
        div.className = 'photo-item';
        // Sửa lỗi: Cho phép click vào thẻ div bao ngoài
        div.onclick = () => openModal(photoIndex);
        
        const img = document.createElement('img');
        img.src = `images/${photo.src}`;
        img.alt = photo.title;
        img.loading = "lazy";
        
        div.appendChild(img);
        gallery.appendChild(div);
    });

    document.querySelector('.hero-cover').style.display = 'none';
    document.getElementById('albums-view').style.display = 'none';
    document.getElementById('photos-view').style.display = 'block';
    window.scrollTo(0, 0);
}

function backToAlbums() {
    document.querySelector('.hero-cover').style.display = 'flex';
    document.getElementById('albums-view').style.display = 'block';
    document.getElementById('photos-view').style.display = 'none';
}

// --- 6. MODAL PRO (HIỆN EXIF) ---
const modal = document.getElementById('image-modal');
const modalExifList = document.getElementById('modal-exif');

function openModal(photoIndex) {
    const photo = currentPhotos[photoIndex];
    document.getElementById('modal-img').src = `images/${photo.src}`;
    document.getElementById('modal-title').innerText = photo.title;
    document.getElementById('modal-desc').innerText = photo.desc;

    // Xóa EXIF cũ và điền EXIF mới
    modalExifList.innerHTML = '';
    if (photo.exif) {
        for (const [key, value] of Object.entries(photo.exif)) {
            modalExifList.innerHTML += `
                <li><span class="exif-label">${capitalize(key)}:</span> <span>${value}</span></li>
            `;
        }
    }
    modal.style.display = "block";
    document.body.style.overflow = "hidden"; // Khóa cuộn trang chính
}

function closeModal() {
    modal.style.display = "none";
    document.body.style.overflow = "auto"; // Mở lại cuộn trang
}
window.onclick = function(event) { if (event.target == modal) closeModal(); }

// Helper function: Viết hoa chữ cái đầu
function capitalize(s) { return s && s[0].toUpperCase() + s.slice(1); }

// --- 7. TABS & SCROLL ANIMATION (Giữ nguyên) ---
function switchTab(tabId, event) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    event.currentTarget.classList.add('active');
    if(tabId === 'blog') backToAlbums();
}

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
    });
}, { threshold: 0.1 });

function observeElements() {
    document.querySelectorAll('.fade-in-element:not(.observed)').forEach(el => {
        observer.observe(el);
        el.classList.add('observed');
    });
}
// Chạy liên tục để bắt các element mới sinh ra do filter
setInterval(observeElements, 500);
