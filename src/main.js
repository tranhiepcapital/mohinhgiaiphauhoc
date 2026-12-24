// Điểm khởi chạy chính: quản lý trạng thái, tìm kiếm tiếng Việt chuẩn dấu, chuyển nền sáng/tối KOH và kết nối cảnh 3D
import './styles.css';
import {
  CHE_DO_NHANH,
  TAT_CA_HE,
  THU_TU_HIEN_THI_HE,
  chuanHoaTimKiem,
  coMoTaChuyenBiet,
  layHeCoQuan,
  layMoTaCauTruc,
  taiDanhMucGiaiPhau,
} from './data/anatomy.js';
import { TrinhXemGiaiPhau3D } from './scene/viewer.js';

const TRANG_THAI_MAC_DINH = {
  explode: 0,
  visible: new Set(TAT_CA_HE),
  selected: [],
  selectionTitle: null,
  selectionId: null,
  isolate: false,
  view: 'three-quarter',
  viewRequest: 0,
  rotate: false,
  tour: false,
  hovered: -1,
  loaded: 0,
  ready: false,
  error: null,
};

const GOI_Y_CO_QUAN = [
  'tim',
  'não',
  'gan',
  'phổi',
  'dạ dày',
  'lách',
  'thận',
  'xương đùi',
  'tủy sống',
  'động mạch chủ',
];

function taoKhoTrangThai(banDau) {
  let state = banDau;
  const listeners = new Set();
  return {
    get: () => state,
    set(capNhat) {
      const patch = typeof capNhat === 'function' ? capNhat(state) : capNhat;
      let changed = false;
      for (const k of Object.keys(patch)) {
        if (!Object.is(patch[k], state[k])) {
          changed = true;
          break;
        }
      }
      if (!changed) return;
      const prev = state;
      state = { ...state, ...patch };
      for (const fn of listeners) fn(state, prev);
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

function timKiemCauTruc(danhSach, tuKhoa, gioiHan = 40) {
  const q = chuanHoaTimKiem(tuKhoa);
  if (!q) return [];
  const ketQua = [];
  for (const item of danhSach) {
    let hang = -1;
    if (item._norm === q || item._idNorm === q) hang = 0;
    else if (item._norm.startsWith(q)) hang = 1;
    else if (item._norm.includes(q) || item._idNorm.includes(q)) hang = 2;
    else continue;
    ketQua.push({ item, hang, len: item.name.length });
  }
  ketQua.sort(
    (a, b) => a.hang - b.hang || a.len - b.len || a.item.name.localeCompare(b.item.name, 'vi')
  );
  return ketQua.slice(0, gioiHan).map((r) => r.item);
}

const $ = (sel) => {
  const el = document.querySelector(sel);
  if (!el) throw new Error(`Thiếu phần tử giao diện: ${sel}`);
  return el;
};

const taoThe = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
};

const khopTapHe = (tap, mang) => tap.size === mang.length && mang.every((id) => tap.has(id));
const dinhDangSo = (n) => n.toLocaleString('vi-VN');

function ganGiaoDien(atlas, store) {
  let viewer = null;
  const app = $('#app');
  const canvas = $('#scene');

  const partIndexById = new Map(atlas.parts.map((p, idx) => [p.id, idx]));
  const countBySystem = new Map();
  for (const p of atlas.parts) {
    countBySystem.set(p.system, (countBySystem.get(p.system) ?? 0) + 1);
  }

  // Xây dựng chỉ mục tìm kiếm đã chuẩn hóa Đ/đ -> d
  const seenNames = new Set();
  const searchable = [];
  for (const c of atlas.concepts) {
    const norm = chuanHoaTimKiem(c.name);
    seenNames.add(norm);
    searchable.push({
      id: c.id,
      name: c.name,
      elements: c.elements,
      _norm: norm,
      _idNorm: c.id.toLowerCase(),
    });
  }
  for (const p of atlas.parts) {
    const norm = chuanHoaTimKiem(p.name);
    if (!seenNames.has(norm)) {
      seenNames.add(norm);
      searchable.push({
        id: p.conceptId,
        name: p.name,
        elements: [p.id],
        _norm: norm,
        _idNorm: p.conceptId.toLowerCase(),
      });
    }
  }

  const chonCauTruc = (title, id, elements) => {
    const hopLe = elements.filter((elId) => partIndexById.has(elId));
    if (hopLe.length === 0) return;
    store.set({
      selected: hopLe,
      selectionTitle: title,
      selectionId: id,
      isolate: false,
      rotate: false,
    });
  };

  const boChon = () => {
    store.set({
      selected: [],
      selectionTitle: null,
      selectionId: null,
      isolate: false,
    });
  };

  const chonTheoChiSoManh = (idx) => {
    const part = atlas.parts[idx];
    if (part) chonCauTruc(part.name, part.conceptId, [part.id]);
  };

  // Chuyển đổi nền Sáng / Tối phong cách KOH
  const themeBtn = $('#theme-toggle');
  const capNhatNutNen = () => {
    const isDark = document.documentElement.dataset.theme === 'dark';
    themeBtn.setAttribute('aria-pressed', String(isDark));
    themeBtn.title = isDark ? 'Chuyển sang nền sáng KOH' : 'Chuyển sang nền tối KOH';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#252b2e' : '#e0e5ec');
  };
  capNhatNutNen();
  themeBtn.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.setItem('koh.theme', nextTheme);
    } catch {}
    capNhatNutNen();
    viewer?.setTheme(nextTheme);
  });

  // Bảng hệ cơ quan và 6 chế độ xem nhanh
  const systemsAside = $('#systems');
  const presetsWrap = $('#presets');
  const presetBtns = CHE_DO_NHANH.map((preset) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = preset.name;
    btn.title = preset.caption;
    btn.addEventListener('click', () => {
      store.set({ visible: new Set(preset.systems), isolate: false });
    });
    presetsWrap.append(btn);
    return { preset, button: btn };
  });

  const systemList = $('#system-list');
  const systemRows = THU_TU_HIEN_THI_HE.filter((id) => (countBySystem.get(id) ?? 0) > 0).map((id) => {
    const sys = layHeCoQuan(id);
    const li = document.createElement('li');
    li.className = 'system-row';
    li.style.setProperty('--dot', sys.color);

    const soloBtn = document.createElement('button');
    soloBtn.type = 'button';
    soloBtn.className = 'solo';
    soloBtn.title = `Chỉ hiển thị ${sys.name.toLowerCase()}`;
    soloBtn.append(taoThe('i', 'dot'), taoThe('span', undefined, sys.short), taoThe('span', 'count', dinhDangSo(countBySystem.get(id) ?? 0)));
    soloBtn.addEventListener('click', () => {
      store.set({ visible: new Set([id]), isolate: false });
    });

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'toggle';
    toggleBtn.setAttribute('role', 'switch');
    toggleBtn.setAttribute('aria-label', `Bật hoặc tắt ${sys.name.toLowerCase()}`);
    toggleBtn.addEventListener('click', () => {
      store.set((st) => {
        const next = new Set(st.visible);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return { visible: next, isolate: false };
      });
    });

    li.append(soloBtn, toggleBtn);
    systemList.append(li);
    return { id, row: li, toggle: toggleBtn };
  });

  $('#open-systems').addEventListener('click', () => systemsAside.classList.add('open'));
  $('#close-systems').addEventListener('click', () => systemsAside.classList.remove('open'));

  // Ô tìm kiếm cấu trúc giải phẫu
  const searchForm = $('.search');
  const searchInput = $('#search');
  const searchList = $('#search-results');
  let ketQuaHienTai = [];
  let viTriChon = -1;

  const dongDanhSachTim = () => {
    searchList.hidden = true;
    viTriChon = -1;
  };

  const veDanhSachTim = () => {
    const q = searchInput.value.trim();
    searchList.replaceChildren();
    if (q) {
      ketQuaHienTai = timKiemCauTruc(searchable, q, 40);
    } else {
      ketQuaHienTai = GOI_Y_CO_QUAN.map((ten) => {
        const n = chuanHoaTimKiem(ten);
        return searchable.find((item) => item._norm === n);
      }).filter(Boolean);
      const titleLi = document.createElement('li');
      titleLi.className = 'suggest-title';
      titleLi.textContent = 'Gợi ý các cơ quan trọng điểm';
      searchList.append(titleLi);
    }

    if (ketQuaHienTai.length === 0) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'empty';
      emptyLi.textContent = 'Không tìm thấy cấu trúc phù hợp. Thử nhập ngắn gọn như “tim”, “xương đùi” hoặc “động mạch”.';
      searchList.append(emptyLi);
    }

    ketQuaHienTai.forEach((item, idx) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      const btn = document.createElement('button');
      btn.type = 'button';
      const tenDep = item.name.charAt(0).toUpperCase() + item.name.slice(1);
      btn.append(
        taoThe('span', undefined, tenDep),
        taoThe('span', 'count', `${dinhDangSo(item.elements.length)} mảnh`)
      );
      btn.setAttribute('aria-selected', String(idx === viTriChon));
      btn.addEventListener('click', () => {
        chonCauTruc(item.name, item.id, item.elements);
        searchInput.value = '';
        dongDanhSachTim();
        searchInput.blur();
      });
      li.append(btn);
      searchList.append(li);
    });
    searchList.hidden = false;
  };

  searchInput.addEventListener('input', () => {
    viTriChon = -1;
    veDanhSachTim();
  });
  searchInput.addEventListener('focus', veDanhSachTim);
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (ketQuaHienTai.length === 0) return;
      const step = e.key === 'ArrowDown' ? 1 : -1;
      viTriChon = (viTriChon + step + ketQuaHienTai.length) % ketQuaHienTai.length;
      veDanhSachTim();
      searchList.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = ketQuaHienTai[viTriChon >= 0 ? viTriChon : 0];
      if (target) {
        chonCauTruc(target.name, target.id, target.elements);
        searchInput.value = '';
        dongDanhSachTim();
        searchInput.blur();
      }
    } else if (e.key === 'Escape') {
      searchInput.value = '';
      dongDanhSachTim();
      searchInput.blur();
    }
  });
  searchForm.addEventListener('submit', (e) => e.preventDefault());
  document.addEventListener('pointerdown', (e) => {
    if (!searchForm.contains(e.target)) dongDanhSachTim();
  });

  // Bảng chi tiết cấu trúc (Inspector)
  const inspector = $('#inspector');
  const inspectorSys = $('#inspector-system');
  const inspectorName = $('#inspector-name');
  const inspectorText = $('#inspector-text');
  const inspectorNote = $('#inspector-note');
  const inspectorRef = $('#inspector-ref');
  const inspectorCount = $('#inspector-count');
  const membersWrap = $('#inspector-members-wrap');
  const membersList = $('#inspector-members');
  const isolateBtn = $('#isolate');

  $('#close-inspector').addEventListener('click', boChon);
  $('#clear-selection').addEventListener('click', boChon);
  isolateBtn.addEventListener('click', () => {
    store.set((st) => ({ isolate: !st.isolate, explode: 0, tour: false }));
  });

  const capNhatBangChiTiet = (st) => {
    if (st.selected.length === 0 || !st.selectionTitle) {
      inspector.hidden = true;
      return;
    }
    const firstPart = atlas.parts[partIndexById.get(st.selected[0]) ?? -1];
    if (!firstPart) {
      inspector.hidden = true;
      return;
    }
    const sys = layHeCoQuan(firstPart.system);
    inspector.hidden = false;
    inspector.style.setProperty('--dot', sys.color);
    inspectorSys.querySelector('span').textContent = sys.name;
    inspectorName.textContent = st.selectionTitle.charAt(0).toUpperCase() + st.selectionTitle.slice(1);
    inspectorText.textContent = layMoTaCauTruc(st.selectionTitle, firstPart.system);
    inspectorNote.hidden = coMoTaChuyenBiet(st.selectionTitle);
    inspectorRef.textContent = st.selectionId ?? firstPart.conceptId;
    inspectorCount.textContent = dinhDangSo(st.selected.length);
    isolateBtn.textContent = st.isolate ? 'Hiện lại giải phẫu xung quanh' : 'Cô lập cấu trúc này';
    isolateBtn.setAttribute('aria-pressed', String(st.isolate));
    membersList.replaceChildren();

    if (st.selected.length > 1) {
      membersWrap.hidden = false;
      const subset = st.selected.slice(0, 40);
      for (const elId of subset) {
        const idx = partIndexById.get(elId);
        const part = idx === undefined ? undefined : atlas.parts[idx];
        if (!part || idx === undefined) continue;
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.append(taoThe('span', undefined, part.name), taoThe('span', undefined, '›'));
        btn.addEventListener('click', () => chonTheoChiSoManh(idx));
        li.append(btn);
        membersList.append(li);
      }
      if (st.selected.length > subset.length) {
        const more = document.createElement('li');
        more.className = 'more';
        more.textContent = `Và ${dinhDangSo(st.selected.length - subset.length)} mảnh khác.`;
        membersList.append(more);
      }
    } else {
      membersWrap.hidden = true;
    }
  };

  // Điều khiển tách lớp, diễn hoạt và góc nhìn máy quay
  const explodeSlider = $('#explode');
  const explodeOutput = $('#explode-value');
  const statusText = $('#status');
  const tourBtn = $('#tour');
  const tourText = $('#tour-text');
  const tourIcon = $('#tour-icon');
  const rotateBtn = $('#rotate');
  const viewBtns = [...document.querySelectorAll('[data-view]')];

  explodeSlider.addEventListener('input', () => {
    store.set({ explode: Number(explodeSlider.value) / 100, tour: false });
  });
  $('#assemble').addEventListener('click', () => store.set({ explode: 0, tour: false }));
  $('#scatter').addEventListener('click', () => store.set({ explode: 1, tour: false }));
  tourBtn.addEventListener('click', () => {
    store.set((st) =>
      st.tour
        ? { tour: false }
        : {
            tour: true,
            isolate: false,
            visible: new Set(TAT_CA_HE),
            selected: [],
            selectionTitle: null,
            selectionId: null,
          }
    );
  });

  for (const btn of viewBtns) {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      store.set((st) => ({ view, viewRequest: st.viewRequest + 1, rotate: false }));
    });
  }

  rotateBtn.addEventListener('click', () => store.set((st) => ({ rotate: !st.rotate })));
  $('#reset').addEventListener('click', () => {
    store.set((st) => ({
      ...TRANG_THAI_MAC_DINH,
      loaded: st.loaded,
      ready: st.ready,
      error: st.error,
      visible: new Set(TAT_CA_HE),
      viewRequest: st.viewRequest + 1,
    }));
    searchInput.value = '';
    dongDanhSachTim();
  });

  $('#fullscreen').addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await app.requestFullscreen();
    } catch {
      statusText.textContent = 'Trình duyệt không hỗ trợ chế độ toàn màn hình tại đây';
    }
  });

  // Hộp thoại giới thiệu
  const aboutDialog = $('#about-dialog');
  const moGioiThieu = () => aboutDialog.showModal();
  $('#about').addEventListener('click', moGioiThieu);
  $('#credits').addEventListener('click', moGioiThieu);
  $('.dialog-close').addEventListener('click', () => aboutDialog.close());
  aboutDialog.addEventListener('click', (e) => {
    if (e.target !== aboutDialog) return;
    const rect = aboutDialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
      aboutDialog.close();
    }
  });

  // Nhãn nổi khi rê chuột qua mảnh 3D
  const hoverLabel = $('#hover-label');
  let pointerPos = { x: 0, y: 0 };
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointerPos = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    if (!hoverLabel.hidden) dinhViNhanNoi();
  });

  const dinhViNhanNoi = () => {
    const parent = canvas.parentElement ?? canvas;
    const x = Math.min(pointerPos.x, parent.clientWidth - hoverLabel.offsetWidth - 24);
    const y = Math.min(pointerPos.y, parent.clientHeight - hoverLabel.offsetHeight - 24);
    hoverLabel.style.left = `${Math.max(8, x)}px`;
    hoverLabel.style.top = `${Math.max(8, y)}px`;
  };

  const capNhatNhanNoi = (st) => {
    const part = st.hovered >= 0 ? atlas.parts[st.hovered] : undefined;
    if (!part) {
      hoverLabel.hidden = true;
      return;
    }
    hoverLabel.style.setProperty('--dot', layHeCoQuan(part.system).color);
    hoverLabel.replaceChildren(taoThe('i'), document.createTextNode(part.name));
    hoverLabel.hidden = false;
    dinhViNhanNoi();
  };

  // Màn hình chờ tải dữ liệu
  const loadingBox = $('#loading');
  const loadingTitle = $('#loading-title');
  const loadingBar = $('#loading-bar');
  const loadingDetail = $('#loading-detail');
  const reloadBtn = $('#reload');
  reloadBtn.addEventListener('click', () => window.location.reload());

  let daAnManHinhCho = false;
  const capNhatTienTrinhTai = (st) => {
    if (st.error) {
      loadingBox.classList.add('error');
      loadingBox.classList.remove('done');
      loadingTitle.textContent = st.error;
      loadingDetail.textContent = '';
      reloadBtn.hidden = false;
      return;
    }
    const pct = Math.round(st.loaded * 100);
    loadingBar.style.width = `${pct}%`;
    loadingDetail.textContent =
      st.loaded < 1
        ? `Đang tải ${dinhDangSo(atlas.parts.length)} mảnh cấu trúc (${pct}%)`
        : 'Đang hoàn thiện không gian 3D';
    if (st.ready && !daAnManHinhCho) {
      daAnManHinhCho = true;
      loadingBox.classList.add('done');
      app.classList.add('ready');
      setTimeout(() => loadingBox.remove(), 1100);
    }
  };

  // Căn bố cục khung 3D theo 3 nhóm thiết bị (điện thoại, máy tính bảng, máy tính)
  const capNhatBoCuc = () => {
    const isMobile = window.innerWidth <= 800;
    const isTablet = window.innerWidth <= 1180;
    const insets = isMobile
      ? { left: 12, right: 12, top: 118, bottom: 236 }
      : { left: isTablet ? 310 : 410, right: 40, top: 84, bottom: 204 };
    viewer?.setComposition(isMobile ? 0 : 0.07, isMobile ? 0.03 : 0.035, insets);
  };
  window.addEventListener('resize', capNhatBoCuc);

  // Phím tắt toàn cục: / để tìm kiếm, Esc để đóng, R để xoay chậm
  document.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (e.key === '/') {
      e.preventDefault();
      searchInput.focus();
    } else if (e.key === 'Escape') {
      if (aboutDialog.open) aboutDialog.close();
      else if (systemsAside.classList.contains('open')) systemsAside.classList.remove('open');
      else if (store.get().selected.length > 0) boChon();
    } else if (e.key === 'r' || e.key === 'R') {
      store.set((st) => ({ rotate: !st.rotate }));
    }
  });

  const dongBoGiaoDien = (next, prev) => {
    if (next.explode !== prev.explode || next.loaded !== prev.loaded) {
      const pct = next.explode * 100;
      if (Number(explodeSlider.value) !== pct) explodeSlider.value = String(pct);
      explodeSlider.style.setProperty('--progress', `${pct}%`);
      explodeOutput.replaceChildren(document.createTextNode(String(Math.round(pct))), taoThe('span', undefined, '%'));
    }

    if (
      next.visible !== prev.visible ||
      next.selected !== prev.selected ||
      next.isolate !== prev.isolate ||
      next.ready !== prev.ready
    ) {
      for (const { preset, button } of presetBtns) {
        button.setAttribute('aria-pressed', String(khopTapHe(next.visible, preset.systems) && !next.isolate));
      }
      for (const { id, row, toggle } of systemRows) {
        const on = next.visible.has(id);
        toggle.setAttribute('aria-checked', String(on));
        row.classList.toggle('off', !on);
      }
      const selSet = new Set(next.selected);
      const soManhHien = atlas.parts.filter((p) =>
        next.isolate ? selSet.has(p.id) : next.visible.has(p.system) || selSet.has(p.id)
      ).length;
      $('#visible-count').textContent = `${dinhDangSo(soManhHien)} / ${dinhDangSo(atlas.parts.length)} mảnh`;
      capNhatBangChiTiet(next);
      if (next.selected.length > 0 && next.selected !== prev.selected) {
        systemsAside.classList.remove('open');
      }
    }

    if (next.tour !== prev.tour) {
      tourText.textContent = next.tour ? 'Tạm dừng diễn hoạt' : 'Xem diễn hoạt tách lớp';
      tourIcon.textContent = next.tour ? 'Ⅱ' : '▷';
      tourBtn.setAttribute('aria-pressed', String(next.tour));
    }

    if (next.rotate !== prev.rotate) {
      rotateBtn.setAttribute('aria-pressed', String(next.rotate));
    }

    if (next.view !== prev.view || next.explode !== prev.explode) {
      for (const btn of viewBtns) {
        btn.setAttribute('aria-pressed', String(btn.dataset.view === next.view));
        btn.disabled = next.explode > 0.8 && btn.dataset.view !== 'front';
      }
    }

    if (next.hovered !== prev.hovered) capNhatNhanNoi(next);
    if (next.loaded !== prev.loaded || next.ready !== prev.ready || next.error !== prev.error) {
      capNhatTienTrinhTai(next);
    }

    const pctInt = Math.round(next.explode * 100);
    statusText.textContent = next.ready
      ? next.isolate && next.selectionTitle
        ? `Đang cô lập: ${next.selectionTitle}`
        : next.tour
          ? 'Đang diễn hoạt tách lớp'
          : pctInt >= 99
            ? 'Đã trải phẳng toàn bộ mảnh'
            : pctInt > 0
              ? `Đang tách lớp ${pctInt}%`
              : next.selectionTitle
                ? `Đang chọn: ${next.selectionTitle}`
                : 'Sẵn sàng khám phá'
      : `Đang lắp ghép ${dinhDangSo(atlas.parts.length)} mảnh`;
  };

  store.subscribe(dongBoGiaoDien);
  dongBoGiaoDien(store.get(), {
    ...store.get(),
    explode: -1,
    visible: new Set(),
    tour: true,
    rotate: true,
    view: 'back',
    hovered: -2,
    loaded: -1,
  });

  return {
    onPick(idx) {
      const st = store.get();
      if (idx < 0) {
        if (!st.isolate && st.selected.length > 0) boChon();
        return;
      }
      chonTheoChiSoManh(idx);
    },
    setScene(v) {
      viewer = v;
      capNhatBoCuc();
    },
  };
}

function hienLoiKhoiDong(thongDiep) {
  const box = document.querySelector('#loading');
  const title = document.querySelector('#loading-title');
  const detail = document.querySelector('#loading-detail');
  const btn = document.querySelector('#reload');
  box?.classList.add('error');
  if (title) title.textContent = thongDiep;
  if (detail) detail.textContent = '';
  if (btn) {
    btn.hidden = false;
    btn.addEventListener('click', () => window.location.reload());
  }
}

async function khoiChay() {
  const canvas = document.querySelector('#scene');
  if (!canvas) throw new Error('Không tìm thấy khung đồ họa 3D.');
  const store = taoKhoTrangThai(TRANG_THAI_MAC_DINH);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const theme = document.documentElement.dataset.theme || 'light';

  let atlas;
  try {
    atlas = await taiDanhMucGiaiPhau();
  } catch (err) {
    hienLoiKhoiDong(err instanceof Error ? err.message : 'Không thể tải danh mục cấu trúc giải phẫu.');
    return;
  }

  const ui = ganGiaoDien(atlas, store);
  try {
    const viewer = new TrinhXemGiaiPhau3D({
      canvas,
      atlas,
      store,
      reducedMotion,
      theme,
      callbacks: {
        onProgress: (p) => store.set({ loaded: p }),
        onReady: () => store.set({ loaded: 1, ready: true }),
        onError: (msg) => store.set({ error: msg }),
        onPick: (idx) => ui.onPick(idx),
      },
    });
    ui.setScene(viewer);
    canvas.dataset.pieceCount = String(viewer.pieceCount);
  } catch (err) {
    store.set({ error: err instanceof Error ? err.message : 'Không thể khởi tạo trình xem 3D.' });
  }
}

khoiChay();
