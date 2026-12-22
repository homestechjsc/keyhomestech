// app.js - Cấu hình Firebase Realtime Database cho HOMESTECH License Center

const firebaseConfig = {
  apiKey: "AIzaSyAldApm_hKF50njmnt6AgcONFITM1SScy8",
  authDomain: "db-key-ht.firebaseapp.com",
  databaseURL: "https://db-key-ht-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "db-key-ht",
  storageBucket: "db-key-ht.firebasestorage.app",
  messagingSenderId: "1057957656918",
  appId: "1:1057957656918:web:31314092035d1baa95fef7",
  measurementId: "G-PFDN1TJ8CV"
};

// Khởi tạo Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const db = firebase.database();
const APPS_REF = db.ref("license_apps");

// Dữ liệu mặc định ban đầu (dùng để khởi tạo nhanh nếu DB đang trống)
const DEFAULT_LICENSE_APPS = [
  {
    name: "HTSoft POS",
    category: "Quán Cafe / F&B",
    description: "Quản lý mã cửa hàng, kích hoạt và gia hạn bản quyền phần mềm bán hàng HTSoft POS (Web & Mobile).",
    url: "https://homestechjsc.github.io/htsoftPos/activeKey.html",
    icon: "fa-solid fa-cash-register",
    iconBg: "bg-blue-50 text-blue-600",
    status: "active",
    order: 1
  },
  {
    name: "MotoRent",
    category: "Cho Thuê Xe",
    description: "Quản lý license key, chi nhánh khách hàng và thời hạn sử dụng ứng dụng cho thuê xe MotoRent.",
    url: "https://homestechjsc.github.io/motorent/activekey.html",
    icon: "fa-solid fa-motorcycle",
    iconBg: "bg-emerald-50 text-emerald-600",
    status: "active",
    order: 2
  },
  {
    name: "Hệ thống tiếp theo",
    category: "Đang phát triển",
    description: "Vị trí chờ cập nhật thêm trang quản lý bản quyền phần mềm mới trong hệ sinh thái HOMESTECH.",
    url: "#",
    icon: "fa-solid fa-plus",
    iconBg: "bg-slate-100 text-slate-500",
    status: "coming_soon",
    order: 3
  }
];

// Hàm lắng nghe danh sách phần mềm realtime
function listenLicenseApps(callback, onError) {
  APPS_REF.on(
    "value",
    (snapshot) => {
      const data = snapshot.val();
      if (!data) {
        callback([]);
        return;
      }
      const list = Object.keys(data).map((id) => ({
        id,
        ...data[id]
      }));
      // Sắp xếp theo thứ tự order tăng dần, sau đó theo thời gian tạo
      list.sort((a, b) => {
        const orderA = Number(a.order ?? 999);
        const orderB = Number(b.order ?? 999);
        if (orderA !== orderB) return orderA - orderB;
        return Number(a.createdAt ?? 0) - Number(b.createdAt ?? 0);
      });
      callback(list);
    },
    (error) => {
      console.error("Lỗi đọc Firebase:", error);
      if (typeof onError === "function") onError(error);
    }
  );
}

// Thêm mới phần mềm
async function addLicenseApp(appData) {
  const newRef = APPS_REF.push();
  await newRef.set({
    ...appData,
    createdAt: Date.now(),
    updatedAt: Date.now()
  });
  return newRef.key;
}

// Cập nhật phần mềm
async function updateLicenseApp(id, appData) {
  await APPS_REF.child(id).update({
    ...appData,
    updatedAt: Date.now()
  });
}

// Xóa phần mềm
async function deleteLicenseApp(id) {
  await APPS_REF.child(id).remove();
}

// Khởi tạo dữ liệu mẫu (chỉ nạp khi DB chưa có dữ liệu)
async function seedDefaultApps() {
  const snap = await APPS_REF.once("value");
  if (snap.exists()) {
    return false;
  }
  const updates = {};
  DEFAULT_LICENSE_APPS.forEach((item, index) => {
    const key = APPS_REF.push().key;
    updates[key] = {
      ...item,
      createdAt: Date.now() + index,
      updatedAt: Date.now() + index
    };
  });
  await APPS_REF.update(updates);
  return true;
}

// Hàm escape HTML an toàn
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}