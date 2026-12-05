const PROPERTY_KEY = "SITUASI_ADMIN_KEY";
const PROPERTY_DATA_FILE = "SITUASI_DATA_FILE_ID";
const PROPERTY_FOLDER = "SITUASI_FILES_FOLDER_ID";
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_ITEMS = 1000;

function doGet() {
  return HtmlService.createHtmlOutputFromFile("Bridge")
    .setTitle("SiTUASI Sync")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function setupSituasi_() {
  const properties = PropertiesService.getScriptProperties();
  if (!properties.getProperty(PROPERTY_KEY)) {
    properties.setProperty(PROPERTY_KEY, Utilities.getUuid() + Utilities.getUuid());
  }
  const folder = getFilesFolder_();
  let dataId = properties.getProperty(PROPERTY_DATA_FILE);
  if (!dataId) {
    const file = folder.createFile(
      "situasi-data.json",
      JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), materi: [], tugas: [] }),
      MimeType.PLAIN_TEXT
    );
    dataId = file.getId();
    properties.setProperty(PROPERTY_DATA_FILE, dataId);
  }
  Logger.log("SiTUASI setup complete. Admin sync key (keep private): %s", properties.getProperty(PROPERTY_KEY));
}

function setupSituasi() {
  setupSituasi_();
  return "Setup selesai. Salin kunci admin dari execution log.";
}

function getContent() {
  const file = getDataFile_();
  const content = JSON.parse(file.getBlob().getDataAsString("UTF-8"));
  if (!Array.isArray(content.materi) || !Array.isArray(content.tugas)) {
    throw new Error("Data materi/tugas di Drive tidak valid.");
  }
  return content;
}

function verifyAdmin(token) {
  requireAdmin_(token);
  return true;
}

function saveContent(content, token) {
  requireAdmin_(token);
  if (!content || !Array.isArray(content.materi) || !Array.isArray(content.tugas)) {
    throw new Error("Data materi dan tugas harus berupa daftar.");
  }
  if (content.materi.length + content.tugas.length > MAX_ITEMS) {
    throw new Error("Jumlah materi dan tugas melebihi batas.");
  }
  const clean = {
    version: 1,
    updatedAt: new Date().toISOString(),
    materi: content.materi.map(item => cleanItem_(item, "materi")),
    tugas: content.tugas.map(item => cleanItem_(item, "tugas"))
  };
  const file = getDataFile_();
  file.setContent(JSON.stringify(clean));
  return { ok: true, updatedAt: clean.updatedAt };
}

function uploadFile(file, token) {
  requireAdmin_(token);
  if (!file || typeof file.name !== "string" || typeof file.base64 !== "string") {
    throw new Error("Berkas tidak lengkap.");
  }
  const name = file.name.replace(/[\\/:*?"<>|]/g, "_").slice(0, 180);
  if (!/\.(pdf|docx?|pptx?|xlsx?|zip|png|jpe?g|txt)$/i.test(name) ||
      file.base64.length > Math.ceil(MAX_FILE_BYTES * 4 / 3) + 8) {
    throw new Error("Tipe berkas tidak didukung atau ukurannya melebihi 5 MB.");
  }
  const bytes = Utilities.base64Decode(file.base64);
  if (!name || bytes.length === 0 || bytes.length > MAX_FILE_BYTES) {
    throw new Error("Ukuran berkas harus antara 1 byte dan 5 MB.");
  }
  const blob = Utilities.newBlob(bytes, String(file.type || "application/octet-stream"), name);
  const driveFile = getFilesFolder_().createFile(blob);
  try {
    driveFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (error) {
    driveFile.setTrashed(true);
    throw new Error("Drive tidak mengizinkan berbagi dengan siapa saja yang memiliki link.");
  }
  return {
    id: driveFile.getId(),
    name: driveFile.getName(),
    kb: Math.max(1, Math.ceil(bytes.length / 1024)),
    url: driveFile.getUrl()
  };
}

function cleanItem_(item, kind) {
  if (!item || typeof item !== "object" || typeof item.id !== "string" ||
      typeof item.judul !== "string" || typeof item.mk !== "string") {
    throw new Error("Ada item " + kind + " yang tidak valid.");
  }
  const fields = kind === "materi"
    ? ["id", "judul", "mk", "ket", "tipe", "kb", "driveUrl", "driveId", "tgl", "dibuat"]
    : ["id", "judul", "mk", "ket", "tipe", "kb", "driveUrl", "driveId", "mulai", "deadline", "dibuat"];
  const clean = {};
  fields.forEach(key => {
    const value = item[key];
    if (typeof value === "string" || typeof value === "number") clean[key] = value;
  });
  return clean;
}

function requireAdmin_(token) {
  const expected = PropertiesService.getScriptProperties().getProperty(PROPERTY_KEY);
  if (!expected || typeof token !== "string" || token !== expected) {
    throw new Error("Kunci sinkronisasi admin tidak valid.");
  }
}

function getDataFile_() {
  const id = PropertiesService.getScriptProperties().getProperty(PROPERTY_DATA_FILE);
  if (!id) throw new Error("Apps Script belum disiapkan. Jalankan setupSituasi dari editor Apps Script.");
  return DriveApp.getFileById(id);
}

function getFilesFolder_() {
  const properties = PropertiesService.getScriptProperties();
  const id = properties.getProperty(PROPERTY_FOLDER);
  if (id) {
    try {
      return DriveApp.getFolderById(id);
    } catch (error) {
      properties.deleteProperty(PROPERTY_FOLDER);
    }
  }
  const folder = DriveApp.createFolder("SiTUASI");
  properties.setProperty(PROPERTY_FOLDER, folder.getId());
  return folder;
}
