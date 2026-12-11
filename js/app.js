/* =========================================================
   ClinicCare — Core Application Logic (ES6+, LocalStorage)
   Author: Cao Trần Phong (MSSV: 241A010549)
   ========================================================= */

const STORAGE_KEY = "cliniccare_appointments_v1";

// Danh sách bác sĩ đại diện cho 4 chuyên khoa (ảnh nén trong images/)
const DOCTORS = [
  {
    id: "doc-noi",
    name: "BS.CKII Trần Minh Quân",
    department: "Nội",
    experience: "15 năm kinh nghiệm",
    schedule: "Thứ 2 – Thứ 6 (Sáng & Chiều)",
    specialty: "Khám nội tổng quát, tim mạch, hô hấp và tư vấn bệnh mạn tính.",
    image: "images/doc-noi.png"
  },
  {
    id: "doc-ngoai",
    name: "ThS.BS Lê Hoàng Nam",
    department: "Ngoại",
    experience: "12 năm kinh nghiệm",
    schedule: "Thứ 2 – Thứ 7 (Ca Sáng)",
    specialty: "Chấn thương chỉnh hình, tiểu phẫu ngoại khoa và phục hồi sau mổ.",
    image: "images/doc-ngoai.png"
  },
  {
    id: "doc-nhi",
    name: "BS.CKI Phạm Ngọc Mai",
    department: "Nhi",
    experience: "11 năm kinh nghiệm",
    schedule: "Thứ 2 – Chủ nhật (Sáng & Chiều)",
    specialty: "Chăm sóc hô hấp nhi, dinh dưỡng trẻ nhỏ và tư vấn tiêm chủng.",
    image: "images/doc-nhi.png"
  },
  {
    id: "doc-rhm",
    name: "BS.CKI Đỗ Gia Bảo",
    department: "Răng Hàm Mặt",
    experience: "9 năm kinh nghiệm",
    schedule: "Thứ 3 – Chủ nhật (Ca Chiều)",
    specialty: "Nha khoa tổng quát, điều trị nội nha, chỉnh nha và thẩm mỹ răng.",
    image: "images/doc-rhm.png"
  }
];

// =========================================================
// TIỆN ÍCH NGÀY THÁNG & FORMAT
// =========================================================
function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDaysISO(days) {
  const dt = new Date();
  dt.setDate(dt.getDate() + days);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDateVN(isoDate) {
  if (!isoDate || !isoDate.includes("-")) return isoDate || "";
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}

function formatDateCompact(isoDate) {
  if (!isoDate || !isoDate.includes("-")) {
    const today = getTodayISO().split("-");
    return `${today[2]}${today[1]}${today[0]}`;
  }
  const [y, m, d] = isoDate.split("-");
  return `${d}${m}${y}`;
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// =========================================================
// TẠO MÃ LỊCH HẸN: CC-[4 CHỮ SỐ NGẪU NHIÊN]-[DDMMYYYY]
// =========================================================
function generateAppointmentCode(isoDate, existingList) {
  const datePart = formatDateCompact(isoDate);
  const usedCodes = new Set(existingList.map((item) => item.code));
  let code = "";

  do {
    const random4 = Math.floor(1000 + Math.random() * 9000);
    code = `CC-${random4}-${datePart}`;
  } while (usedCodes.has(code));

  return code;
}

// =========================================================
// QUẢN LÝ DỮ LIỆU LOCALSTORAGE
// =========================================================
function getSeedAppointments() {
  const d0 = getTodayISO();
  const d1 = addDaysISO(1);
  const d2 = addDaysISO(2);
  const d3 = addDaysISO(4);

  return [
    {
      code: `CC-4821-${formatDateCompact(d0)}`,
      fullName: "Nguyễn Minh Khôi",
      phone: "0912345678",
      email: "minhkhoi.nguyen@email.vn",
      department: "Nội",
      visitDate: d0,
      timeSlot: "Sáng: 08:00 - 11:30",
      symptoms: "Đau đầu nhẹ và mất ngủ kéo dài 3 ngày, cần kiểm tra huyết áp tổng quát.",
      status: "Đã xác nhận",
      createdAt: new Date().toISOString()
    },
    {
      code: `CC-7390-${formatDateCompact(d1)}`,
      fullName: "Trần Thị Thu Hà",
      phone: "0987654321",
      email: "thuha.tran@email.vn",
      department: "Răng Hàm Mặt",
      visitDate: d1,
      timeSlot: "Chiều: 13:30 - 17:00",
      symptoms: "Ê buốt răng hàm dưới khi uống nước lạnh, mong muốn kiểm tra và lấy cao răng.",
      status: "Chờ xác nhận",
      createdAt: new Date().toISOString()
    },
    {
      code: `CC-2615-${formatDateCompact(d2)}`,
      fullName: "Lê Quốc Bảo",
      phone: "0365123498",
      email: "quocbao.le@email.vn",
      department: "Nhi",
      visitDate: d2,
      timeSlot: "Sáng: 08:00 - 11:30",
      symptoms: "Bé 5 tuổi ho khan về đêm và sổ mũi nhẹ 2 hôm nay, ăn uống vẫn bình thường.",
      status: "Chờ xác nhận",
      createdAt: new Date().toISOString()
    },
    {
      code: `CC-5104-${formatDateCompact(d3)}`,
      fullName: "Phạm Anh Tuấn",
      phone: "0778901234",
      email: "anhtuan.pham@email.vn",
      department: "Ngoại",
      visitDate: d3,
      timeSlot: "Chiều: 13:30 - 17:00",
      symptoms: "Đau khớp cổ chân phải sau khi chơi thể thao, sưng nhẹ khi đi lại nhiều.",
      status: "Đã hủy",
      createdAt: new Date().toISOString()
    }
  ];
}

function loadAppointments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = getSeedAppointments();
      saveAppointments(seed);
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Không thể đọc dữ liệu từ LocalStorage:", err);
    return [];
  }
}

function saveAppointments(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// =========================================================
// TRẠNG THÁI ỨNG DỤNG & THAM CHIẾU DOM
// =========================================================
let appointments = loadAppointments();
let sortOrder = "asc"; // "asc" = tăng dần, "desc" = giảm dần
let lastCreatedCode = null;
let selectedDetailCode = null;
let activeDoctorDept = "ALL";

const navTabs = document.querySelectorAll(".nav-tab");
const viewSections = document.querySelectorAll(".view-section");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const headerNavWrap = document.getElementById("headerNavWrap");

// Booking Form DOM
const bookingForm = document.getElementById("bookingForm");
const fullNameInput = document.getElementById("fullName");
const phoneInput = document.getElementById("phone");
const emailInput = document.getElementById("email");
const departmentSelect = document.getElementById("department");
const visitDateInput = document.getElementById("visitDate");
const symptomsInput = document.getElementById("symptoms");
const symptomCount = document.getElementById("symptomCount");
const resetBookingBtn = document.getElementById("resetBookingBtn");

// Department preview DOM
const previewDocImg = document.getElementById("previewDocImg");
const previewDocName = document.getElementById("previewDocName");
const previewDocRole = document.getElementById("previewDocRole");

// Admin Portal DOM
const searchInput = document.getElementById("searchInput");
const filterDept = document.getElementById("filterDept");
const filterStatus = document.getElementById("filterStatus");
const sortDateBtn = document.getElementById("sortDateBtn");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");
const tableCountInfo = document.getElementById("tableCountInfo");
const appointmentTableBody = document.getElementById("appointmentTableBody");
const exportCsvBtn = document.getElementById("exportCsvBtn");

// Insights & E-Ticket DOM
const kpiTotal = document.getElementById("kpiTotal");
const kpiPending = document.getElementById("kpiPending");
const kpiConfirmed = document.getElementById("kpiConfirmed");
const kpiCancelled = document.getElementById("kpiCancelled");
const kpiRate = document.getElementById("kpiRate");
const deptChart = document.getElementById("deptChart");
const slotChart = document.getElementById("slotChart");
const ticketSearchInput = document.getElementById("ticketSearchInput");
const ticketSearchBtn = document.getElementById("ticketSearchBtn");
const ticketContainer = document.getElementById("ticketContainer");
const doctorsGrid = document.getElementById("doctorsGrid");
const doctorFilters = document.getElementById("doctorFilters");

// Modals & Toast DOM
const successModal = document.getElementById("successModal");
const modalCode = document.getElementById("modalCode");
const modalSummary = document.getElementById("modalSummary");
const copyCodeBtn = document.getElementById("copyCodeBtn");
const modalGoAdminBtn = document.getElementById("modalGoAdminBtn");
const modalGoTicketBtn = document.getElementById("modalGoTicketBtn");
const modalCloseBtn = document.getElementById("modalCloseBtn");

const detailModal = document.getElementById("detailModal");
const detailModalBadge = document.getElementById("detailModalBadge");
const detailModalTitle = document.getElementById("detailModalTitle");
const detailModalBody = document.getElementById("detailModalBody");
const detailModalSymptoms = document.getElementById("detailModalSymptoms");
const detailOpenTicketBtn = document.getElementById("detailOpenTicketBtn");
const detailCloseBtn = document.getElementById("detailCloseBtn");

const toastEl = document.getElementById("toast");
let toastTimer = null;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2800);
}

// =========================================================
// ĐIỀU HƯỚNG SPA (CHUYỂN GIỮA 3 GIAO DIỆN)
// =========================================================
function switchView(viewName) {
  navTabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.view === viewName);
  });

  viewSections.forEach((sec) => {
    sec.classList.toggle("active", sec.id === `view-${viewName}`);
  });

  headerNavWrap.classList.remove("open");

  if (viewName === "admin") {
    renderAdminTable();
  } else if (viewName === "insights") {
    renderInsights();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

navTabs.forEach((tab) => {
  tab.addEventListener("click", () => switchView(tab.dataset.view));
});

document.querySelectorAll("[data-view-jump]").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.viewJump));
});

document.querySelector("[data-view-link='booking']").addEventListener("click", (e) => {
  e.preventDefault();
  switchView("booking");
});

mobileMenuBtn.addEventListener("click", () => {
  headerNavWrap.classList.toggle("open");
});

// =========================================================
// GIAO DIỆN 1: VALIDATION & XỬ LÝ ĐẶT LỊCH
// =========================================================
const VN_PHONE_REGEX = /^(03|05|07|08|09)\d{8}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function setFieldError(fieldId, inputEl, message) {
  const errEl = document.getElementById(`err-${fieldId}`);
  if (errEl) errEl.textContent = message;
  if (inputEl) inputEl.classList.toggle("is-invalid", Boolean(message));
}

function clearAllErrors() {
  ["fullName", "phone", "email", "department", "visitDate", "timeSlot", "symptoms"].forEach((id) => {
    const errEl = document.getElementById(`err-${id}`);
    const inputEl = document.getElementById(id);
    if (errEl) errEl.textContent = "";
    if (inputEl) inputEl.classList.remove("is-invalid");
  });
}

function validateBookingForm() {
  let isValid = true;
  const todayISO = getTodayISO();

  const fullName = fullNameInput.value.trim();
  const phone = phoneInput.value.trim();
  const email = emailInput.value.trim();
  const department = departmentSelect.value;
  const visitDate = visitDateInput.value;
  const selectedSlot = bookingForm.querySelector("input[name='timeSlot']:checked");
  const symptoms = symptomsInput.value.trim();

  // 1. Họ tên
  if (!fullName) {
    setFieldError("fullName", fullNameInput, "Vui lòng nhập họ tên bệnh nhân.");
    isValid = false;
  } else if (fullName.length < 2) {
    setFieldError("fullName", fullNameInput, "Họ tên cần tối thiểu 2 ký tự.");
    isValid = false;
  } else {
    setFieldError("fullName", fullNameInput, "");
  }

  // 2. Số điện thoại (Regex Việt Nam 10 chữ số bắt đầu bằng 0)
  if (!phone) {
    setFieldError("phone", phoneInput, "Vui lòng nhập số điện thoại liên hệ.");
    isValid = false;
  } else if (!VN_PHONE_REGEX.test(phone)) {
    setFieldError(
      "phone",
      phoneInput,
      "Số điện thoại phải gồm 10 chữ số với đầu số Việt Nam (03, 05, 07, 08, 09)."
    );
    isValid = false;
  } else {
    setFieldError("phone", phoneInput, "");
  }

  // 3. Email
  if (!email) {
    setFieldError("email", emailInput, "Vui lòng nhập địa chỉ email.");
    isValid = false;
  } else if (!EMAIL_REGEX.test(email)) {
    setFieldError("email", emailInput, "Định dạng email chưa hợp lệ (ví dụ: ten@domain.com).");
    isValid = false;
  } else {
    setFieldError("email", emailInput, "");
  }

  // 4. Khoa khám
  if (!department) {
    setFieldError("department", departmentSelect, "Vui lòng chọn khoa khám.");
    isValid = false;
  } else {
    setFieldError("department", departmentSelect, "");
  }

  // 5. Ngày khám (không cho phép ngày trong quá khứ)
  if (!visitDate) {
    setFieldError("visitDate", visitDateInput, "Vui lòng chọn ngày khám.");
    isValid = false;
  } else if (visitDate < todayISO) {
    setFieldError("visitDate", visitDateInput, "Không được chọn ngày trong quá khứ.");
    isValid = false;
  } else {
    setFieldError("visitDate", visitDateInput, "");
  }

  // 6. Khung giờ
  if (!selectedSlot) {
    setFieldError("timeSlot", null, "Vui lòng chọn khung giờ khám.");
    isValid = false;
  } else {
    setFieldError("timeSlot", null, "");
  }

  // 7. Triệu chứng
  if (!symptoms) {
    setFieldError("symptoms", symptomsInput, "Vui lòng mô tả ngắn gọn triệu chứng bệnh.");
    isValid = false;
  } else if (symptoms.length < 5) {
    setFieldError("symptoms", symptomsInput, "Vui lòng mô tả triệu chứng rõ hơn (tối thiểu 5 ký tự).");
    isValid = false;
  } else {
    setFieldError("symptoms", symptomsInput, "");
  }

  if (!isValid) return null;

  return {
    fullName,
    phone,
    email,
    department,
    visitDate,
    timeSlot: selectedSlot.value,
    symptoms
  };
}

function updateDeptPreview(deptName) {
  const doc = DOCTORS.find((d) => d.department === deptName) || DOCTORS[0];
  previewDocImg.src = doc.image;
  previewDocImg.alt = doc.name;
  previewDocName.textContent = doc.name;
  previewDocRole.textContent = `Khoa ${doc.department} • ${doc.experience}`;
}

departmentSelect.addEventListener("change", (e) => {
  updateDeptPreview(e.target.value);
  if (e.target.value) setFieldError("department", departmentSelect, "");
});

symptomsInput.addEventListener("input", () => {
  symptomCount.textContent = `${symptomsInput.value.length} / 300`;
});

// Tự lọc chỉ cho nhập số ở ô điện thoại
phoneInput.addEventListener("input", () => {
  phoneInput.value = phoneInput.value.replace(/\D/g, "").slice(0, 10);
});

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const validData = validateBookingForm();
  if (!validData) {
    showToast("Vui lòng kiểm tra lại các trường thông tin bị báo đỏ.");
    return;
  }

  const newAppointment = {
    code: generateAppointmentCode(validData.visitDate, appointments),
    ...validData,
    status: "Chờ xác nhận",
    createdAt: new Date().toISOString()
  };

  appointments.unshift(newAppointment);
  saveAppointments(appointments);
  lastCreatedCode = newAppointment.code;

  openSuccessModal(newAppointment);
  bookingForm.reset();
  clearAllErrors();
  visitDateInput.min = getTodayISO();
  visitDateInput.value = getTodayISO();
  symptomCount.textContent = "0 / 300";
});

resetBookingBtn.addEventListener("click", () => {
  setTimeout(() => {
    clearAllErrors();
    visitDateInput.min = getTodayISO();
    visitDateInput.value = getTodayISO();
    symptomCount.textContent = "0 / 300";
    updateDeptPreview("Nội");
  }, 0);
});

// =========================================================
// MODAL TÙY CHỈNH (KHÔNG DÙNG ALERT)
// =========================================================
function openSuccessModal(appointment) {
  modalCode.textContent = appointment.code;
  modalSummary.innerHTML = `
    <div><span>Bệnh nhân</span><strong>${escapeHTML(appointment.fullName)}</strong></div>
    <div><span>Số điện thoại</span><strong>${escapeHTML(appointment.phone)}</strong></div>
    <div><span>Khoa khám</span><strong>Khoa ${escapeHTML(appointment.department)}</strong></div>
    <div><span>Ngày khám</span><strong>${formatDateVN(appointment.visitDate)}</strong></div>
    <div style="grid-column:1/-1;"><span>Khung giờ</span><strong>${escapeHTML(appointment.timeSlot)}</strong></div>
  `;
  successModal.classList.add("open");
}

function closeSuccessModal() {
  successModal.classList.remove("open");
}

copyCodeBtn.addEventListener("click", async () => {
  const code = modalCode.textContent;
  try {
    await navigator.clipboard.writeText(code);
    showToast(`Đã sao chép mã ${code}`);
  } catch {
    showToast(`Mã lịch hẹn: ${code}`);
  }
});

modalCloseBtn.addEventListener("click", closeSuccessModal);
successModal.addEventListener("click", (e) => {
  if (e.target === successModal) closeSuccessModal();
});

modalGoAdminBtn.addEventListener("click", () => {
  closeSuccessModal();
  searchInput.value = "";
  filterDept.value = "ALL";
  filterStatus.value = "ALL";
  switchView("admin");
});

modalGoTicketBtn.addEventListener("click", () => {
  closeSuccessModal();
  ticketSearchInput.value = lastCreatedCode || "";
  switchView("insights");
  renderETicket(lastCreatedCode);
});

// Detail Modal
function openDetailModal(code) {
  const item = appointments.find((a) => a.code === code);
  if (!item) return;
  selectedDetailCode = code;
  detailModalBadge.textContent = item.code;
  detailModalTitle.textContent = item.fullName;
  detailModalBody.innerHTML = `
    <div><span>Số điện thoại</span><strong>${escapeHTML(item.phone)}</strong></div>
    <div><span>Email</span><strong>${escapeHTML(item.email)}</strong></div>
    <div><span>Chuyên khoa</span><strong>Khoa ${escapeHTML(item.department)}</strong></div>
    <div><span>Trạng thái</span><strong>${escapeHTML(item.status)}</strong></div>
    <div><span>Ngày khám</span><strong>${formatDateVN(item.visitDate)}</strong></div>
    <div><span>Khung giờ</span><strong>${escapeHTML(item.timeSlot)}</strong></div>
  `;
  detailModalSymptoms.textContent = item.symptoms;
  detailModal.classList.add("open");
}

function closeDetailModal() {
  detailModal.classList.remove("open");
}

detailCloseBtn.addEventListener("click", closeDetailModal);
detailModal.addEventListener("click", (e) => {
  if (e.target === detailModal) closeDetailModal();
});

detailOpenTicketBtn.addEventListener("click", () => {
  closeDetailModal();
  ticketSearchInput.value = selectedDetailCode || "";
  switchView("insights");
  renderETicket(selectedDetailCode);
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeSuccessModal();
    closeDetailModal();
  }
});

// =========================================================
// GIAO DIỆN 2: TRA CỨU, LỌC, ĐỔI TRẠNG THÁI & SẮP XẾP
// =========================================================
function getStatusBadgeClass(status) {
  if (status === "Đã xác nhận") return "status-confirmed";
  if (status === "Đã hủy") return "status-cancelled";
  return "status-pending";
}

function getFilteredAndSortedAppointments() {
  const keyword = searchInput.value.trim().toLowerCase();
  const deptVal = filterDept.value;
  const statusVal = filterStatus.value;

  const filtered = appointments.filter((item) => {
    const matchKeyword =
      !keyword ||
      item.code.toLowerCase().includes(keyword) ||
      item.phone.toLowerCase().includes(keyword);
    const matchDept = deptVal === "ALL" || item.department === deptVal;
    const matchStatus = statusVal === "ALL" || item.status === statusVal;
    return matchKeyword && matchDept && matchStatus;
  });

  // Sắp xếp theo Ngày khám (và phân phụ theo Sáng trước Chiều)
  return filtered.sort((a, b) => {
    const slotOrderA = a.timeSlot.startsWith("Sáng") ? "0" : "1";
    const slotOrderB = b.timeSlot.startsWith("Sáng") ? "0" : "1";
    const keyA = `${a.visitDate}-${slotOrderA}`;
    const keyB = `${b.visitDate}-${slotOrderB}`;
    return sortOrder === "asc" ? keyA.localeCompare(keyB) : keyB.localeCompare(keyA);
  });
}

function renderAdminTable() {
  const list = getFilteredAndSortedAppointments();
  tableCountInfo.textContent = `Đang hiển thị ${list.length} / ${appointments.length} lịch hẹn`;

  if (list.length === 0) {
    appointmentTableBody.innerHTML = `
      <tr>
        <td colspan="7">
          <div class="empty-state">
            <strong>Không tìm thấy lịch hẹn phù hợp</strong>
            Thử đổi từ khóa tìm kiếm (Mã lịch hẹn hoặc Số điện thoại) hoặc nhấn "Xóa bộ lọc".
          </div>
        </td>
      </tr>
    `;
    return;
  }

  appointmentTableBody.innerHTML = list
    .map((item) => {
      const badgeClass = getStatusBadgeClass(item.status);
      const isHighlight = item.code === lastCreatedCode ? "row-highlight" : "";
      const isConfirmed = item.status === "Đã xác nhận";
      const isCancelled = item.status === "Đã hủy";

      return `
        <tr class="${isHighlight}">
          <td><span class="code-chip">${escapeHTML(item.code)}</span></td>
          <td class="patient-cell">
            <strong>${escapeHTML(item.fullName)}</strong>
            <small>${escapeHTML(item.email)}</small>
          </td>
          <td style="font-variant-numeric:tabular-nums;font-weight:600;">${escapeHTML(item.phone)}</td>
          <td><span class="dept-chip">${escapeHTML(item.department)}</span></td>
          <td class="datetime-cell">
            <strong>${formatDateVN(item.visitDate)}</strong>
            <span>${escapeHTML(item.timeSlot)}</span>
          </td>
          <td><span class="status-badge ${badgeClass}">${escapeHTML(item.status)}</span></td>
          <td>
            <div class="row-actions">
              <button
                type="button"
                class="action-mini confirm"
                data-action="confirm"
                data-code="${escapeHTML(item.code)}"
                ${isConfirmed ? "disabled" : ""}
              >Xác nhận</button>
              <button
                type="button"
                class="action-mini cancel"
                data-action="cancel"
                data-code="${escapeHTML(item.code)}"
                ${isCancelled ? "disabled" : ""}
              >Hủy</button>
              <button
                type="button"
                class="action-mini detail"
                data-action="detail"
                data-code="${escapeHTML(item.code)}"
                title="Xem chi tiết triệu chứng"
              >Chi tiết</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

// Event Delegation cho các nút đổi trạng thái trực tiếp trên dòng
appointmentTableBody.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;

  const { action, code } = btn.dataset;
  if (action === "detail") {
    openDetailModal(code);
    return;
  }

  const target = appointments.find((item) => item.code === code);
  if (!target) return;

  if (action === "confirm") {
    target.status = "Đã xác nhận";
    saveAppointments(appointments);
    renderAdminTable();
    showToast(`Đã xác nhận lịch hẹn ${code}`);
  } else if (action === "cancel") {
    target.status = "Đã hủy";
    saveAppointments(appointments);
    renderAdminTable();
    showToast(`Đã chuyển lịch hẹn ${code} sang Đã hủy`);
  }
});

searchInput.addEventListener("input", renderAdminTable);
filterDept.addEventListener("change", renderAdminTable);
filterStatus.addEventListener("change", renderAdminTable);

sortDateBtn.addEventListener("click", () => {
  sortOrder = sortOrder === "asc" ? "desc" : "asc";
  sortDateBtn.textContent =
    sortOrder === "asc" ? "Ngày khám: Tăng dần ↑" : "Ngày khám: Giảm dần ↓";
  renderAdminTable();
});

resetFiltersBtn.addEventListener("click", () => {
  searchInput.value = "";
  filterDept.value = "ALL";
  filterStatus.value = "ALL";
  renderAdminTable();
});

// Xuất CSV danh sách lịch hẹn
exportCsvBtn.addEventListener("click", () => {
  const list = getFilteredAndSortedAppointments();
  if (list.length === 0) {
    showToast("Không có dữ liệu để xuất.");
    return;
  }
  const headers = ["Ma lich hen", "Ho ten", "So dien thoai", "Email", "Khoa", "Ngay kham", "Khung gio", "Trang thai", "Trieu chung"];
  const rows = list.map((item) => [
    item.code,
    item.fullName,
    item.phone,
    item.email,
    item.department,
    formatDateVN(item.visitDate),
    item.timeSlot,
    item.status,
    item.symptoms.replace(/\r?\n/g, " ")
  ]);

  const csvContent =
    "\uFEFF" +
    [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `ClinicCare_LichHen_${formatDateCompact(getTodayISO())}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  showToast("Đã tải xuống file CSV danh sách lịch hẹn.");
});

// =========================================================
// GIAO DIỆN 3: THỐNG KÊ, BÁC SĨ & PHIẾU KHÁM ĐIỆN TỬ
// =========================================================
function generateBarcodeSVG(text) {
  // Sinh mã vạch trang trí xác định theo chuỗi mã lịch hẹn
  let bars = "";
  let x = 6;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    const w1 = (code % 3) + 1.5;
    const gap = ((code >> 2) % 2) + 1.5;
    const w2 = ((code >> 1) % 2) + 1;
    bars += `<rect x="${x}" y="2" width="${w1}" height="40" fill="#2C2420"/>`;
    x += w1 + gap;
    bars += `<rect x="${x}" y="2" width="${w2}" height="40" fill="#2C2420"/>`;
    x += w2 + 2.2;
  }
  return `<svg viewBox="0 0 ${Math.max(200, x + 6)} 44" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>`;
}

function renderETicket(codeQuery) {
  const q = (codeQuery || "").trim().toLowerCase();
  const item = q
    ? appointments.find((a) => a.code.toLowerCase() === q || a.phone === q)
    : appointments[0];

  if (!item) {
    ticketContainer.innerHTML = `
      <div class="eticket" style="text-align:center;color:var(--text-muted);padding:28px 16px;">
        Không tìm thấy phiếu khám cho mã <strong>${escapeHTML(codeQuery)}</strong>.<br>
        Vui lòng kiểm tra lại Mã lịch hẹn hoặc Số điện thoại.
      </div>
    `;
    return;
  }

  const badgeClass = getStatusBadgeClass(item.status);
  ticketContainer.innerHTML = `
    <div class="eticket">
      <div class="eticket-head">
        <div>
          <strong style="font-size:15px;">PHIẾU KHÁM CLINICCARE</strong>
          <div style="font-size:11.5px;color:var(--text-muted);">Xuất trình tại quầy tiếp đón trước 15 phút</div>
        </div>
        <span class="status-badge ${badgeClass}">${escapeHTML(item.status)}</span>
      </div>

      <div class="eticket-grid">
        <div><span>Bệnh nhân</span><strong>${escapeHTML(item.fullName)}</strong></div>
        <div><span>Số điện thoại</span><strong>${escapeHTML(item.phone)}</strong></div>
        <div><span>Chuyên khoa</span><strong>Khoa ${escapeHTML(item.department)}</strong></div>
        <div><span>Ngày khám</span><strong>${formatDateVN(item.visitDate)}</strong></div>
        <div style="grid-column:1/-1;"><span>Khung giờ</span><strong>${escapeHTML(item.timeSlot)}</strong></div>
      </div>

      <div class="barcode-wrap">
        ${generateBarcodeSVG(item.code)}
        <div class="barcode-code">${escapeHTML(item.code)}</div>
      </div>

      <div style="display:flex;gap:8px;" class="no-print">
        <button type="button" class="btn btn-primary btn-sm" style="flex:1;" id="printTicketBtn">In phiếu khám</button>
      </div>
    </div>
  `;

  const printBtn = document.getElementById("printTicketBtn");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }
}

function renderDoctors() {
  const list =
    activeDoctorDept === "ALL"
      ? DOCTORS
      : DOCTORS.filter((d) => d.department === activeDoctorDept);

  doctorsGrid.innerHTML = list
    .map(
      (doc) => `
      <article class="doctor-card">
        <div class="doctor-img-wrap">
          <img src="${doc.image}" alt="${escapeHTML(doc.name)}" width="400" height="400" loading="lazy">
        </div>
        <div class="doctor-body">
          <span class="doctor-dept">Khoa ${escapeHTML(doc.department)}</span>
          <h3>${escapeHTML(doc.name)}</h3>
          <div class="doctor-meta">
            <strong>${escapeHTML(doc.experience)}</strong><br>
            ${escapeHTML(doc.specialty)}<br>
            <span style="display:inline-block;margin-top:6px;color:var(--text-main);font-weight:600;">${escapeHTML(doc.schedule)}</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm book-dept-btn" data-dept="${escapeHTML(doc.department)}">
            Đặt lịch khoa ${escapeHTML(doc.department)}
          </button>
        </div>
      </article>
    `
    )
    .join("");
}

doctorsGrid.addEventListener("click", (e) => {
  const btn = e.target.closest(".book-dept-btn");
  if (!btn) return;
  const dept = btn.dataset.dept;
  departmentSelect.value = dept;
  updateDeptPreview(dept);
  switchView("booking");
  fullNameInput.focus();
  showToast(`Đã chọn sẵn Khoa ${dept} trên phiếu đặt lịch.`);
});

doctorFilters.addEventListener("click", (e) => {
  const pill = e.target.closest(".filter-pill");
  if (!pill) return;
  doctorFilters.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
  pill.classList.add("active");
  activeDoctorDept = pill.dataset.docDept;
  renderDoctors();
});

function renderInsights() {
  const total = appointments.length;
  const pending = appointments.filter((a) => a.status === "Chờ xác nhận").length;
  const confirmed = appointments.filter((a) => a.status === "Đã xác nhận").length;
  const cancelled = appointments.filter((a) => a.status === "Đã hủy").length;
  const rate = total ? Math.round((confirmed / total) * 100) : 0;

  kpiTotal.textContent = total;
  kpiPending.textContent = pending;
  kpiConfirmed.textContent = confirmed;
  kpiCancelled.textContent = cancelled;
  kpiRate.textContent = `Tỷ lệ xác nhận: ${rate}%`;

  // Biểu đồ theo khoa
  const deptDefs = [
    { name: "Nội", cls: "green" },
    { name: "Ngoại", cls: "accent" },
    { name: "Nhi", cls: "amber" },
    { name: "Răng Hàm Mặt", cls: "" }
  ];

  deptChart.innerHTML = deptDefs
    .map((d) => {
      const count = appointments.filter((a) => a.department === d.name).length;
      const pct = total ? Math.round((count / total) * 100) : 0;
      return `
        <div>
          <div class="bar-item-head">
            <span>Khoa ${d.name}</span>
            <span>${count} lịch (${pct}%)</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill ${d.cls}" style="width:${pct}%;"></div>
          </div>
        </div>
      `;
    })
    .join("");

  // Biểu đồ theo khung giờ
  const morningCount = appointments.filter((a) => a.timeSlot.startsWith("Sáng")).length;
  const afternoonCount = total - morningCount;
  const mPct = total ? Math.round((morningCount / total) * 100) : 0;
  const aPct = total ? Math.round((afternoonCount / total) * 100) : 0;

  slotChart.innerHTML = `
    <div>
      <div class="bar-item-head">
        <span>Ca Sáng (08:00 - 11:30)</span>
        <span>${morningCount} lịch (${mPct}%)</span>
      </div>
      <div class="bar-track"><div class="bar-fill amber" style="width:${mPct}%;"></div></div>
    </div>
    <div>
      <div class="bar-item-head">
        <span>Ca Chiều (13:30 - 17:00)</span>
        <span>${afternoonCount} lịch (${aPct}%)</span>
      </div>
      <div class="bar-track"><div class="bar-fill green" style="width:${aPct}%;"></div></div>
    </div>
  `;

  renderDoctors();
  renderETicket(ticketSearchInput.value || lastCreatedCode || "");
}

ticketSearchBtn.addEventListener("click", () => {
  renderETicket(ticketSearchInput.value);
});

ticketSearchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") renderETicket(ticketSearchInput.value);
});

// =========================================================
// KHỞI TẠO BAN ĐẦU
// =========================================================
function init() {
  const today = getTodayISO();
  visitDateInput.min = today;
  visitDateInput.value = today;
  updateDeptPreview("Nội");
  renderAdminTable();
  renderInsights();
}

init();
