const languageToClass = {
  Python: "devicon-python-plain devicon-plain-colored",
  JavaScript: "devicon-javascript-plain devicon-plain-colored",
  TypeScript: "devicon-typescript-plain devicon-plain-colored",
  Java: "devicon-java-plain devicon-plain-colored",
  "C++": "devicon-cplusplus-plain devicon-plain-colored",
  "C#": "devicon-csharp-plain devicon-plain-colored",
  Go: "devicon-go-plain devicon-plain-colored",
  Rust: "devicon-rust-plain devicon-plain-colored",
  PHP: "devicon-php-plain devicon-plain-colored",
  Kotlin: "devicon-kotlin-plain devicon-plain-colored",
  Swift: "devicon-swift-plain devicon-plain-colored",
};

const databaseToClass = {
  PostgreSQL: "devicon-postgresql-plain devicon-plain-colored",
  MySQL: "devicon-mysql-plain devicon-plain-colored",
  MongoDB: "devicon-mongodb-plain devicon-plain-colored",
  SQLite: "devicon-sqlite-plain devicon-plain-colored",
  Redis: "devicon-redis-plain devicon-plain-colored",
  MariaDB: "devicon-mariadb-plain devicon-plain-colored",
  Oracle: "devicon-oracle-plain devicon-plain-colored",
  Firebase: "devicon-firebase-plain devicon-plain-colored",
  Supabase: "devicon-supabase-plain devicon-plain-colored",
  "SQL Server": "devicon-microsoftsqlserver-plain devicon-plain-colored",
};

export function getLanguageIconClass(name) {
  return languageToClass[name] ?? "devicon-devicon-plain";
}

export function getDatabaseIconClass(name) {
  return databaseToClass[name] ?? "devicon-devicon-plain";
}
