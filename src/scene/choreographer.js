// Bộ điều phối chuyển động tách lớp theo độ sâu giải phẫu và trải phẳng dạng lưới bảo tàng
import { layDoSauHe } from '../data/anatomy.js';

export const CHIEU_CAO_TAM_CO_THE = 0.9;
const NGUONG_TACH_LOP = 0.45;
const DO_TRE_TOI_DA = 0.5;
const CHIEU_CAO_CO_THE = 1.75;

const gioiHan = (giaTri, min, max) => Math.min(max, Math.max(min, giaTri));

export function lamMuotBac5(t) {
  const x = gioiHan(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

// Hàm băm tất định (FNV-1a) giúp mỗi mảnh có độ lệch và góc xoay ổn định
export function bamTatDinh(chuoi, hatGiong = 0) {
  let h = 2166136261 ^ hatGiong;
  for (let i = 0; i < chuoi.length; i++) {
    h ^= chuoi.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 13;
  h = Math.imul(h, 1540483477);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

export function tinhGiaiDoanTach(tiLe) {
  const t = gioiHan(tiLe, 0, 1);
  return {
    separate: Math.min(1, t / NGUONG_TACH_LOP),
    inventory: Math.max(0, (t - NGUONG_TACH_LOP) / (1 - NGUONG_TACH_LOP)),
  };
}

function tinhDoTre(heId, caoY, nhieu) {
  const lop = 1 - layDoSauHe(heId);
  const doCao = 1 - gioiHan(caoY / CHIEU_CAO_CO_THE, 0, 1);
  return DO_TRE_TOI_DA * gioiHan(0.6 * lop + 0.3 * doCao + 0.1 * gioiHan(nhieu, 0, 1), 0, 1);
}

function tinhTienTrinh(t, tre) {
  return lamMuotBac5((t - tre) / (1 - tre));
}

function tinhDichChuyenTachLop(manh, tiLe) {
  if (tiLe <= 0) return [0, 0, 0];
  const doSau = layDoSauHe(manh.system);
  if (doSau <= 0) return [0, 0, 0];
  const [cx, cy, cz] = manh.center;
  let nx = cx;
  let nz = cz;
  let dist = Math.hypot(nx, nz);
  if (dist < 1e-4) {
    const goc = bamTatDinh(manh.id) * Math.PI * 2;
    nx = Math.cos(goc);
    nz = Math.sin(goc);
    dist = 1;
  }
  nx /= dist;
  nz /= dist;
  const banKinh = 0.12 + 0.5 * doSau;
  const lechY = (cy - CHIEU_CAO_TAM_CO_THE) * 0.22 * doSau;
  return [nx * banKinh * tiLe, lechY * tiLe, nz * banKinh * tiLe];
}

function xepLuoiTrungBay(danhSachManh, tyLeKhung = 1) {
  const oLuoi = danhSachManh.map((m) => ({
    id: m.id,
    width: Math.max(0.035, m.width) + 0.04,
    height: Math.max(0.035, m.height) + 0.04,
  }));
  const tongDienTich = oLuoi.reduce((acc, o) => acc + o.width * o.height, 0);
  const rongNhat = Math.max(0.3, ...oLuoi.map((o) => o.width));
  const rongMucTieu = Math.max(rongNhat, Math.sqrt(tongDienTich * gioiHan(tyLeKhung, 0.5, 1.5)) * 1.18);
  oLuoi.sort((a, b) => b.height - a.height || a.id.localeCompare(b.id));

  const cells = new Map();
  let curX = 0;
  let curY = 0;
  let hangCao = 0;
  let rongToiDa = 0;

  for (const o of oLuoi) {
    if (curX > 0 && curX + o.width > rongMucTieu) {
      curX = 0;
      curY += hangCao;
      hangCao = 0;
    }
    cells.set(o.id, {
      x: curX + o.width / 2,
      y: -curY - o.height / 2,
      width: o.width,
      height: o.height,
    });
    curX += o.width;
    rongToiDa = Math.max(rongToiDa, curX);
    hangCao = Math.max(hangCao, o.height);
  }

  const tongCao = curY + hangCao;
  for (const cell of cells.values()) {
    cell.x -= rongToiDa / 2;
    cell.y += tongCao / 2;
  }
  return { cells, width: rongToiDa, height: tongCao };
}

export class BoDieuPhoiTachLop {
  constructor(parts, aspect) {
    this.parts = parts;
    this.aspect = aspect;
    this.offsets = new Float32Array(parts.length * 3);
    this.angles = new Float32Array(parts.length);
    this.axes = new Float32Array(parts.length * 3);
    this.sheetY = CHIEU_CAO_TAM_CO_THE;
    this.layout = { cells: new Map(), width: 0, height: 0 };
    this.visible = null;
    this.layoutKey = '';

    this.cache = parts.map((p, idx) => {
      const r1 = bamTatDinh(p.id, 1);
      const chieu = bamTatDinh(p.id, 2) < 0.5 ? -1 : 1;
      const phi = bamTatDinh(p.id, 3) * Math.PI * 2;
      const z = bamTatDinh(p.id, 4) * 2 - 1;
      const r = Math.sqrt(Math.max(0, 1 - z * z));
      const axis = [r * Math.cos(phi), z, r * Math.sin(phi)];
      this.axes.set(axis, idx * 3);
      return {
        delay: tinhDoTre(p.system, p.center[1], r1),
        flightDelay: 0.35 * bamTatDinh(p.id, 5),
        spin: chieu * (0.15 + 0.35 * bamTatDinh(p.id, 6)),
        axis,
      };
    });
  }

  setAspect(aspect) {
    this.aspect = aspect;
  }

  setVisible(visibleSet) {
    this.visible = visibleSet;
  }

  ensureLayout() {
    const key = `${this.aspect.toFixed(3)}:${this.visible ? [...this.visible].sort().join(',') : '*'}`;
    if (key === this.layoutKey) return;
    const danhSach = this.visible ? this.parts.filter((p) => this.visible.has(p.id)) : this.parts;
    this.layout = xepLuoiTrungBay(danhSach, this.aspect);
    this.layoutKey = key;
  }

  update({ separate, inventory }) {
    if (inventory > 0) this.ensureLayout();
    const { offsets, angles, parts, cache, layout, sheetY } = this;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const c = cache[i];
      const progSep = tinhTienTrinh(separate, c.delay);
      const [dx, dy, dz] = tinhDichChuyenTachLop(p, progSep);
      let ox = dx;
      let oy = dy;
      let oz = dz;
      let ang = c.spin * progSep;

      if (inventory > 0) {
        const cell = layout.cells.get(p.id);
        if (cell) {
          const progInv = tinhTienTrinh(inventory, c.flightDelay);
          const [cx, cy, cz] = p.center;
          ox = dx + (cell.x - cx - dx) * progInv;
          oy = dy + (cell.y + sheetY - cy - dy) * progInv;
          oz = dz + (-cz - dz) * progInv;
          ang *= 1 - progInv;
        }
      }
      offsets[i * 3] = ox || 0;
      offsets[i * 3 + 1] = oy || 0;
      offsets[i * 3 + 2] = oz || 0;
      angles[i] = ang || 0;
    }
  }
}
