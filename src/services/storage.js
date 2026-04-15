const fs = require('node:fs/promises');
const path = require('node:path');
const { MongoClient } = require('mongodb');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const STATE_FILE = path.join(DATA_DIR, 'state.json');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');

const MONGODB_URI = process.env.MONGODB_URI || '';
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'spxbottracking';
const MONGODB_CONFIG_COLLECTION =
  process.env.MONGODB_CONFIG_COLLECTION || 'bot_config';
const CONFIG_DOC_ID = 'runtime-config';

let mongoClientPromise = null;

function isMongoEnabled() {
  return Boolean(MONGODB_URI);
}

async function getMongoClient() {
  if (!isMongoEnabled()) return null;

  if (!mongoClientPromise) {
    const client = new MongoClient(MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
    });
    mongoClientPromise = client.connect();
  }

  return mongoClientPromise;
}

async function getConfigCollection() {
  const client = await getMongoClient();
  if (!client) return null;
  return client.db(MONGODB_DB_NAME).collection(MONGODB_CONFIG_COLLECTION);
}

async function ensureMongoConnection() {
  if (!isMongoEnabled()) return;
  const client = await getMongoClient();
  await client.db(MONGODB_DB_NAME).command({ ping: 1 });
}

function normalizeCode(value) {
  return String(value || '').trim().toUpperCase();
}

function sanitizeConfig(raw) {
  const config = raw && typeof raw === 'object' ? raw : {};
  const trackingCodes = Array.isArray(config.trackingCodes)
    ? config.trackingCodes.map(normalizeCode).filter(Boolean)
    : [];

  return {
    trackingCodes,
    channelId: typeof config.channelId === 'string' ? config.channelId : '',
    updatedAt: Number(config.updatedAt || 0),
  };
}

async function ensureJsonFile(filePath, defaultValue) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });

  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(filePath, `${JSON.stringify(defaultValue, null, 2)}\n`, 'utf8');
  }
}

async function readJson(filePath, fallback) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function writeJson(filePath, value) {
  await fs.writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

async function ensureDataFiles() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await ensureJsonFile(STATE_FILE, {});
  await ensureJsonFile(CONFIG_FILE, {
    trackingCodes: [],
    channelId: '',
    updatedAt: 0,
  });

  await ensureMongoConnection();
}

async function readState() {
  return readJson(STATE_FILE, {});
}

async function writeState(state) {
  await writeJson(STATE_FILE, state);
}

async function readConfig() {
  if (isMongoEnabled()) {
    const collection = await getConfigCollection();
    const doc = await collection.findOne({ _id: CONFIG_DOC_ID });

    if (doc) {
      return sanitizeConfig(doc);
    }

    // One-time migration bootstrap from file storage if MongoDB doc doesn't exist yet.
    const fileRaw = await readJson(CONFIG_FILE, {
      trackingCodes: [],
      channelId: '',
      updatedAt: 0,
    });
    const fileConfig = sanitizeConfig(fileRaw);

    await collection.updateOne(
      { _id: CONFIG_DOC_ID },
      {
        $set: {
          trackingCodes: fileConfig.trackingCodes,
          channelId: fileConfig.channelId,
          updatedAt: Date.now(),
        },
      },
      { upsert: true }
    );

    return fileConfig;
  }

  const raw = await readJson(CONFIG_FILE, {
    trackingCodes: [],
    channelId: '',
    updatedAt: 0,
  });

  return sanitizeConfig(raw);
}

async function writeConfig(config) {
  const sanitized = sanitizeConfig(config);

  if (isMongoEnabled()) {
    const collection = await getConfigCollection();
    await collection.updateOne(
      { _id: CONFIG_DOC_ID },
      {
        $set: {
          trackingCodes: Array.from(new Set(sanitized.trackingCodes)),
          channelId: sanitized.channelId,
          updatedAt: Date.now(),
        },
      },
      { upsert: true }
    );

    return;
  }

  await writeJson(CONFIG_FILE, {
    trackingCodes: Array.from(new Set(sanitized.trackingCodes)),
    channelId: sanitized.channelId,
    updatedAt: Date.now(),
  });
}

module.exports = {
  ensureDataFiles,
  readState,
  writeState,
  readConfig,
  writeConfig,
};
