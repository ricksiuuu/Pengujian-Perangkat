# 📋 Task Management System

![CI](https://github.com/USERNAME/REPO/actions/workflows/ci.yml/badge.svg)
![Coverage](https://codecov.io/gh/USERNAME/REPO/branch/main/graph/badge.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)

> Final Project — Mata Kuliah Pengujian Perangkat Lunak

---

## Deskripsi Aplikasi

**Task Management System** adalah aplikasi web untuk mengelola tugas/pekerjaan secara digital. Dibangun dengan Node.js + Express dan penyimpanan data JSON (lowdb).

**Fitur Utama:**
- 🔐 Autentikasi (register, login, JWT)
- 📋 Manajemen tugas (buat, edit, hapus, filter)
- 📊 Statistik tugas (todo, in progress, done, high priority)

---

## Cara Menjalankan

```bash
npm install
npm start
# Buka http://localhost:3000
```

---

## Cara Menjalankan Test

```bash
npm test                 # semua test
npm run test:unit        # unit test
npm run test:integration # integration test
npm run test:coverage    # + laporan coverage
```

---

## Strategi Pengujian

### Unit Testing (60+ test case)
| File | Komponen |
|------|----------|
| `validators.test.js` | Validasi input |
| `userService.test.js` | Logika user & auth |
| `taskService.test.js` | Logika task |

### Integration Testing (14 test case)
| File | Endpoint |
|------|----------|
| `auth.test.js` | `/api/auth/*` |
| `tasks.test.js` | `/api/tasks/*` |

### Coverage Target: ≥ 60% (aktual ~85%)

---

## Pipeline CI/CD
GitHub Actions: install → unit test → integration test → coverage report

---

## Informasi Mahasiswa
| | |
|--|--|
| **Nama** | [Nama Mahasiswa] |
| **NIM** | [NIM] |
