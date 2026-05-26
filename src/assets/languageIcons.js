// Fallback icon mapping using simple text abbreviations
const languageToAbbr = {
  Python: "Py",
  JavaScript: "JS",
  TypeScript: "TS",
  Java: "Java",
  "C++": "C++",
  "C#": "C#",
  Go: "Go",
  Rust: "Rs",
  PHP: "PHP",
  Kotlin: "Kt",
  Swift: "Sw",
};

const databaseToAbbr = {
  PostgreSQL: "PG",
  MySQL: "SQL",
  MongoDB: "DB",
  SQLite: "Lite",
  Redis: "Redis",
  MariaDB: "MDB",
  Oracle: "Ora",
  Firebase: "FB",
  Supabase: "Sup",
  "SQL Server": "MSSQL",
};

export function getLanguageIconClass(name) {
  return languageToAbbr[name] ?? name?.substring(0, 2).toUpperCase() ?? "??";
}

export function getDatabaseIconClass(name) {
  return databaseToAbbr[name] ?? name?.substring(0, 2).toUpperCase() ?? "??";
}
