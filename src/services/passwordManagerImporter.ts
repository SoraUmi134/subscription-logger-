import { PasswordManagerEntry } from '../types';

/**
 * CSV文字列をパースする
 */
function parseCSV(csv: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    const nextChar = csv[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // エスケープされた引用符
        currentField += '"';
        i++;
      } else {
        // 引用符の開始/終了
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      // フィールドの終了
      currentRow.push(currentField);
      currentField = '';
    } else if ((char === '\n' || char === '\r') && !inQuotes) {
      // 行の終了
      if (currentField || currentRow.length > 0) {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
      }
      // \r\nの場合は次の文字をスキップ
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
    } else {
      currentField += char;
    }
  }

  // 最後のフィールドと行を追加
  if (currentField || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  return rows;
}

/**
 * 1Passwordの形式をパース
 * フォーマット: Title, URL, Username, Password, Notes
 */
function parse1PasswordCSV(csv: string): PasswordManagerEntry[] {
  const rows = parseCSV(csv);
  const entries: PasswordManagerEntry[] = [];

  // ヘッダー行をスキップ（存在する場合）
  const startIndex = rows[0] && rows[0][0]?.toLowerCase().includes('title') ? 1 : 0;

  for (let i = startIndex; i < rows.length; i++) {
    const row = rows[i];
    if (row.length >= 2) {
      entries.push({
        title: row[0]?.trim() || '',
        url: row[1]?.trim() || '',
        username: row[2]?.trim(),
        notes: row[4]?.trim(),
      });
    }
  }

  return entries;
}

/**
 * Bitwardenの形式をパース
 * フォーマット: folder, favorite, type, name, notes, fields, login_uri, login_username, login_password, login_totp
 */
function parseBitwardenCSV(csv: string): PasswordManagerEntry[] {
  const rows = parseCSV(csv);
  const entries: PasswordManagerEntry[] = [];

  // ヘッダー行をスキップ
  const startIndex = rows[0] && rows[0][0]?.toLowerCase().includes('folder') ? 1 : 0;

  for (let i = startIndex; i < rows.length; i++) {
    const row = rows[i];
    if (row.length >= 7) {
      entries.push({
        title: row[3]?.trim() || '',
        url: row[6]?.trim() || '',
        username: row[7]?.trim(),
        notes: row[4]?.trim(),
      });
    }
  }

  return entries;
}

/**
 * Chromeの形式をパース
 * フォーマット: name, url, username, password
 */
function parseChromeCSV(csv: string): PasswordManagerEntry[] {
  const rows = parseCSV(csv);
  const entries: PasswordManagerEntry[] = [];

  // ヘッダー行をスキップ
  const startIndex = rows[0] && rows[0][0]?.toLowerCase().includes('name') ? 1 : 0;

  for (let i = startIndex; i < rows.length; i++) {
    const row = rows[i];
    if (row.length >= 2) {
      entries.push({
        title: row[0]?.trim() || '',
        url: row[1]?.trim() || '',
        username: row[2]?.trim(),
      });
    }
  }

  return entries;
}

/**
 * 汎用的なCSVパーサー（自動検出）
 */
export function parsePasswordManagerCSV(csv: string): PasswordManagerEntry[] {
  if (!csv || csv.trim().length === 0) {
    return [];
  }

  const firstLine = csv.split('\n')[0].toLowerCase();

  // フォーマットを自動検出
  if (firstLine.includes('login_uri') || firstLine.includes('bitwarden')) {
    return parseBitwardenCSV(csv);
  } else if (firstLine.includes('folder') && firstLine.includes('favorite')) {
    return parseBitwardenCSV(csv);
  } else if (firstLine.includes('title') && firstLine.includes('password')) {
    return parse1PasswordCSV(csv);
  } else if (firstLine.includes('name') && firstLine.includes('url')) {
    return parseChromeCSV(csv);
  }

  // デフォルトは1Password形式として扱う
  return parse1PasswordCSV(csv);
}

/**
 * パスワードマネージャーのエントリーからサブスク候補を抽出
 */
export function extractSubscriptionCandidates(entries: PasswordManagerEntry[]): PasswordManagerEntry[] {
  // URLが存在するエントリーのみをフィルタリング
  return entries.filter(entry => {
    if (!entry.url) return false;

    // ローカルホストやIPアドレスを除外
    const url = entry.url.toLowerCase();
    if (url.includes('localhost') || url.includes('127.0.0.1') || url.includes('192.168.')) {
      return false;
    }

    return true;
  });
}
